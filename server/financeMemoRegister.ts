import { and, desc, eq, gte, lt } from "drizzle-orm";
import {
  adminAuditLogs,
  financeMemoRegister,
  importBatches,
} from "../drizzle/schema";
import { getDb } from "./db";
import { parseFinancialFile, type FinancialImportFormat } from "./financialImport";

export type FinanceMemoRegisterEntryInput = {
  serialNumber?: string | null;
  memoNumber: string;
  memoDate: Date;
};

type ParsedRegisterRow = FinanceMemoRegisterEntryInput & { source: "excel" | "word" };

type RegisterParseResult = {
  format: FinancialImportFormat;
  sheetName: string;
  entries: ParsedRegisterRow[];
  errors: string[];
  scannedRows: number;
};

const normalizeDigits = (value: string) => value
  .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
  .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0));

const cleanText = (value: unknown) => normalizeDigits(String(value ?? ""))
  .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
  .replace(/[ً-ٰٟـ]/g, "")
  .trim();

const normalizeHeader = (value: string) => cleanText(value)
  .normalize("NFKC")
  .replace(/[إأآٱ]/g, "ا")
  .replace(/ى/g, "ي")
  .replace(/ة/g, "ه")
  .toLowerCase()
  .replace(/[^a-zA-Z0-9\u0600-\u06ff]+/g, " ")
  .trim()
  .split(/\s+/)
  .filter(Boolean)
  .sort()
  .join(" ");

const aliases = {
  serialNumber: ["التسلسل", "التسلسل رقم", "الرقم التسلسلي", "تسلسل", "مسلسل", "م", "serial", "sequence"],
  memoNumber: ["رقم المذكرة", "رقم مذكرة", "رقم المذكرة المالية", "رقم مالي", "الرقم المالي", "memo number", "memo no", "memo_number"],
  memoDate: ["تاريخها", "تاريخ المذكرة", "التاريخ", "تاريخ", "date", "memo date", "memo_date"],
} as const;

type RegisterField = keyof typeof aliases;
const normalizedAliases = Object.fromEntries(
  Object.entries(aliases).map(([field, names]) => [field, names.map(normalizeHeader)])
) as Record<RegisterField, string[]>;

function baseHeaderAndGroup(header: string) {
  const parenthesized = header.match(/^(.*)\s+\((\d+)\)$/);
  if (parenthesized) return { base: parenthesized[1], group: Math.max(0, Number(parenthesized[2]) - 1) };
  const suffixed = header.match(/^(.*?)(?:__|_)(\d+)$/);
  if (suffixed) return { base: suffixed[1], group: Number(suffixed[2]) };
  return { base: header, group: 0 };
}

function fieldForHeader(header: string): { field: RegisterField; group: number } | null {
  const { base, group } = baseHeaderAndGroup(header);
  const normalized = normalizeHeader(base);
  for (const field of Object.keys(normalizedAliases) as RegisterField[]) {
    if (normalizedAliases[field].includes(normalized)) return { field, group };
  }
  return null;
}

function parseMemoDate(value: unknown): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Date(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate(), 12));
  }
  const raw = cleanText(value).replace(/[.\-]/g, "/");
  if (!raw) return null;
  const parts = raw.match(/^(\d{1,4})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,4})$/);
  if (parts) {
    const first = Number(parts[1]);
    const second = Number(parts[2]);
    const third = Number(parts[3]);
    const yearFirst = parts[1].length === 4;
    const year = yearFirst ? first : (third < 100 ? 2000 + third : third);
    const month = yearFirst ? second : second;
    const day = yearFirst ? third : first;
    if (year < 1900 || year > 2200 || month < 1 || month > 12 || day < 1 || day > 31) return null;
    const date = new Date(Date.UTC(year, month - 1, day, 12));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
      ? date
      : null;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), 12));
}

function parseRegisterRows(rows: Array<Record<string, unknown>>, source: "excel" | "word") {
  const entries: ParsedRegisterRow[] = [];
  const errors: string[] = [];
  rows.forEach((row, rowIndex) => {
    const groups = new Map<number, Partial<Record<RegisterField, string>>>();
    for (const [header, value] of Object.entries(row)) {
      const mapped = fieldForHeader(header);
      if (!mapped) continue;
      const group = groups.get(mapped.group) ?? {};
      group[mapped.field] = cleanText(value);
      groups.set(mapped.group, group);
    }
    for (const [groupIndex, group] of Array.from(groups.entries()).sort(([a], [b]) => a - b)) {
      const memoNumber = group.memoNumber?.trim() ?? "";
      const rawDate = group.memoDate?.trim() ?? "";
      const serialNumber = group.serialNumber?.trim() ?? "";
      if (!memoNumber && !rawDate && !serialNumber) continue;
      if (normalizeHeader(memoNumber) === normalizeHeader("رقم المذكرة") &&
          normalizeHeader(rawDate) === normalizeHeader("تاريخها")) continue;
      const memoDate = parseMemoDate(rawDate);
      if (!memoNumber || !memoDate) {
        errors.push(`الصف ${rowIndex + 2}، مجموعة الجدول ${groupIndex + 1}: رقم المذكرة أو التاريخ فارغ/غير صالح.`);
        continue;
      }
      entries.push({ serialNumber: serialNumber || null, memoNumber, memoDate, source });
    }
  });
  return { entries, errors };
}

async function parseRegisterFile(base64: string, filename: string): Promise<RegisterParseResult> {
  const extension = filename.trim().toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
  if (!extension || !["xlsx", "xls", "csv", "docx"].includes(extension)) {
    throw new Error("قائمة المالية تقبل Excel ‏(.xlsx/.xls)، CSV، أو Word ‏(.docx). الصورة الممسوحة تحتاج إدخالًا يدويًا.");
  }
  const parsed = await parseFinancialFile(base64, filename);
  if (parsed.format === "pdf") {
    throw new Error("استيراد قائمة الأرقام يدعم Excel أو Word فقط؛ ملف PDF المصوّر أدخلي صفوفه يدويًا.");
  }
  const source = parsed.format === "docx" ? "word" : "excel";
  const { entries, errors } = parseRegisterRows(parsed.rows, source);
  if (!entries.length && !errors.length) {
    errors.push("لم أتعرف على أعمدة الجدول. المطلوب: التسلسل (اختياري)، رقم المذكرة، وتاريخها.");
  }
  return { format: parsed.format, sheetName: parsed.sheetName, entries, errors, scannedRows: parsed.rows.length };
}

export async function validateFinanceMemoRegisterImport(base64: string, filename: string) {
  const parsed = await parseRegisterFile(base64, filename);
  return {
    isValid: parsed.entries.length > 0 && parsed.errors.length === 0,
    format: parsed.format,
    sheetName: parsed.sheetName,
    totalRows: parsed.scannedRows,
    validRows: parsed.entries.length,
    errors: parsed.errors.slice(0, 30),
    sample: parsed.entries.slice(0, 8).map(entry => ({
      serialNumber: entry.serialNumber ?? null,
      memoNumber: entry.memoNumber,
      memoDate: entry.memoDate,
    })),
  };
}

function dateKey(date: Date | string) {
  return new Date(date).toISOString().slice(0, 10);
}

export async function commitFinanceMemoRegisterImport(input: {
  base64: string;
  filename: string;
  createdBy: number;
}) {
  const parsed = await parseRegisterFile(input.base64, input.filename);
  if (parsed.errors.length || !parsed.entries.length) {
    throw new Error(parsed.errors.join("\n") || "لا توجد صفوف صالحة للاعتماد.");
  }
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  return db.transaction(async tx => {
    const [batch] = await tx.insert(importBatches).values({
      category: "finance",
      originalFilename: `FINANCE-MEMO-LIST: ${input.filename}`.slice(0, 255),
      status: "validating",
      totalRows: parsed.entries.length,
      createdBy: input.createdBy,
    });
    const batchId = Number(batch.insertId);
    const existingRows = await tx.select({ memoNumber: financeMemoRegister.memoNumber, memoDate: financeMemoRegister.memoDate }).from(financeMemoRegister);
    const existing = new Set(existingRows.map(row => `${row.memoNumber}|${dateKey(row.memoDate)}`));
    const seen = new Set<string>();
    const pending: Array<typeof financeMemoRegister.$inferInsert> = [];
    let skipped = 0;
    for (const entry of parsed.entries) {
      const key = `${entry.memoNumber}|${dateKey(entry.memoDate)}`;
      if (existing.has(key) || seen.has(key)) {
        skipped += 1;
        continue;
      }
      seen.add(key);
      pending.push({
        serialNumber: entry.serialNumber || null,
        memoNumber: entry.memoNumber,
        memoDate: entry.memoDate,
        source: entry.source,
        sourceFilename: input.filename.slice(0, 255),
        createdBy: input.createdBy,
      });
    }
    if (pending.length) await tx.insert(financeMemoRegister).values(pending);
    const summary = `مضاف: ${pending.length}، مكرر متجاوز: ${skipped}`;
    await tx.update(importBatches)
      .set({ status: "imported", importedRows: pending.length, errorSummary: summary, completedAt: new Date() })
      .where(eq(importBatches.id, batchId));
    await tx.insert(adminAuditLogs).values({
      actorId: input.createdBy,
      action: "import_committed",
      entityType: "import_batch",
      entityId: batchId,
      entityLabel: input.filename.slice(0, 255),
      details: `استيراد قائمة أرقام المذكرات الرسمية: ${summary}.`,
    });
    return { batchId, totalRows: parsed.entries.length, inserted: pending.length, skipped, summary };
  });
}

export async function addManualFinanceMemoRegisterEntry(input: {
  serialNumber?: string;
  memoNumber: string;
  memoDate: Date;
  createdBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  const memoNumber = normalizeDigits(input.memoNumber.trim());
  const date = parseMemoDate(input.memoDate);
  if (!date) throw new Error("تاريخ المذكرة غير صالح.");
  const from = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const to = new Date(from.getTime() + 24 * 60 * 60 * 1000);
  return db.transaction(async tx => {
    const [existing] = await tx.select({ id: financeMemoRegister.id })
      .from(financeMemoRegister)
      .where(and(
        eq(financeMemoRegister.memoNumber, memoNumber),
        gte(financeMemoRegister.memoDate, from),
        lt(financeMemoRegister.memoDate, to),
      ))
      .limit(1);
    if (existing) throw new Error("رقم المذكرة مسجل مسبقًا في قائمة المالية لهذا التاريخ.");
    const [result] = await tx.insert(financeMemoRegister).values({
      serialNumber: input.serialNumber?.trim() || null,
      memoNumber,
      memoDate: date,
      source: "manual",
      sourceFilename: null,
      createdBy: input.createdBy,
    });
    return { success: true as const, id: Number(result.insertId) };
  });
}

export async function listFinanceMemoRegister(limit = 1000) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: financeMemoRegister.id,
    serialNumber: financeMemoRegister.serialNumber,
    memoNumber: financeMemoRegister.memoNumber,
    memoDate: financeMemoRegister.memoDate,
    source: financeMemoRegister.source,
    sourceFilename: financeMemoRegister.sourceFilename,
    createdAt: financeMemoRegister.createdAt,
  })
    .from(financeMemoRegister)
    .orderBy(desc(financeMemoRegister.memoDate), desc(financeMemoRegister.id))
    .limit(limit);
}
