import XLSXModule from "xlsx";
import mammoth from "mammoth";
import { extractTextItems } from "unpdf";
import { eq } from "drizzle-orm";
import {
  adminAuditLogs,
  financialEntries,
  importBatches,
  warehouses,
} from "../drizzle/schema";
import { getDb } from "./db";

const XLSX = (XLSXModule as unknown as { default?: typeof XLSXModule }).default ?? XLSXModule;

type FinancialRow = Record<string, unknown>;

export type FinancialImportFormat = "excel" | "csv" | "docx" | "pdf";

export interface ParsedFinancialFile {
  format: FinancialImportFormat;
  /** Sheet name for Excel/CSV, or a human label for Word/PDF tables. */
  sheetName: string;
  rows: FinancialRow[];
}

/** Arabic-Indic (٠-٩) and Extended Arabic-Indic (۰-۹) digits → ASCII. */
const normalizeDigits = (value: string) =>
  value
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0));

const text = (value: unknown) =>
  normalizeDigits(String(value ?? ""))
    // Bidi controls / BOM that Word and PDF extractors sprinkle into Arabic text.
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
    .replaceAll("٬", ",")
    .replaceAll("٫", ".")
    .trim();

const numberValue = (value: unknown) => {
  let normalized = text(value).replaceAll(",", "").replace(/\s+/g, "");
  // Accounting-style negatives: (1,250.50) or a trailing minus.
  if (/^\(.*\)$/.test(normalized)) normalized = `-${normalized.slice(1, -1)}`;
  if (normalized.endsWith("-")) normalized = `-${normalized.slice(0, -1)}`;
  const result = Number(normalized);
  return Number.isFinite(result) ? result : NaN;
};

const aliases = {
  entryNumber: ["رقم القيد", "رقم القيد المالي", "ENTRYNO", "ENTRY_NUMBER", "entryNumber"],
  entryDate: ["تاريخ القيد", "التاريخ", "ENTRYDATE", "ENTRY_DATE", "entryDate"],
  invoiceNumber: ["رقم الفاتورة", "الفاتورة", "INVOICENO", "INVOICE_NUMBER", "invoiceNumber"],
  disbursementNumber: ["رقم أمر الصرف", "أمر الصرف", "رقم التصرف", "DISBURSEMENTNO", "DISBURSEMENT_NUMBER", "disbursementNumber"],
  receiptMemoNumber: ["رقم مذكرة الاستلام", "مذكرة الاستلام", "رقم مذكرة الإدخال", "RECEIPT_MEMO_NO", "RECEIPT_MEMO_NUMBER", "receiptMemoNumber"],
  referenceNumber: ["الرقم المالي", "رقم المرجع", "REFERENCE_NO", "REFERENCE_NUMBER", "referenceNumber"],
  amount: ["القيمة", "المبلغ", "الإجمالي", "AMOUNT", "amount"],
  currency: ["العملة", "CURRENCY", "currency"],
  warehouse: ["المستودع", "اسم المستودع", "WAREHOUSE", "WAREHOUSE_NAME", "warehouseName"],
  warehouseCode: ["رمز المستودع", "كود المستودع", "WAREHOUSE_CODE", "warehouseCode"],
  description: ["البيان", "الوصف", "الملاحظات", "DESCRIPTION", "description"],
} as const;

type AliasField = keyof typeof aliases;

/**
 * Header comparison key: unify Arabic letter variants, drop diacritics/tatweel
 * and punctuation, and sort tokens so a PDF header extracted in visual (RTL)
 * word order — «القيد رقم» — still matches the alias «رقم القيد».
 */
function normalizeHeader(value: unknown) {
  const cleaned = text(value)
    .normalize("NFKC")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .toLowerCase()
    .replace(/[:：()[\]{}«»"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.split(" ").filter(Boolean).sort().join(" ");
}

const normalizedAliases = Object.fromEntries(
  Object.entries(aliases).map(([field, names]) => [field, names.map(normalizeHeader)]),
) as Record<AliasField, string[]>;

function headerMatchesField(header: string, field: AliasField) {
  return normalizedAliases[field].includes(normalizeHeader(header));
}

function findValue(row: FinancialRow, names: readonly string[]) {
  const wanted = names.map(normalizeHeader);
  const key = Object.keys(row).find(candidate => wanted.includes(normalizeHeader(candidate)));
  return key ? row[key] : undefined;
}

function parseDate(value: unknown) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  const raw = text(value);
  if (!raw) return null;
  // Syrian files write day/month/year; try that before Date, which would read
  // 01/12/2026 as January 12.
  const match = raw.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
  if (match) {
    const year = Number(match[3]) < 100 ? 2000 + Number(match[3]) : Number(match[3]);
    const date = new Date(Date.UTC(year, Number(match[2]) - 1, Number(match[1]), 12));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

// ---------------------------------------------------------------------------
// Format detection
// ---------------------------------------------------------------------------

function detectFormat(buffer: Buffer, filename?: string): FinancialImportFormat {
  if (!buffer.length) throw new Error("ملف المالية فارغ، يرجى اختيار ملف صالح.");
  const extension = filename?.trim().toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
  if (extension === "doc") {
    throw new Error("صيغة Word القديمة (.doc) غير مدعومة. يرجى حفظ الملف بصيغة .docx أو Excel ثم إعادة المحاولة.");
  }
  // Magic bytes win over the extension so a misnamed file still parses.
  if (buffer.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";
  if (buffer[0] === 0x50 && buffer[1] === 0x4b) {
    // ZIP container: .docx and .xlsx are told apart by their entry names,
    // which appear in plain text in the local file headers.
    const head = buffer.toString("latin1");
    if (head.includes("word/document.xml")) return "docx";
    if (head.includes("xl/workbook.xml") || head.includes("xl/worksheets/")) return "excel";
    if (extension === "docx") return "docx";
    if (extension === "xlsx" || extension === "xls") return "excel";
    throw new Error("تعذر التعرف على نوع ملف المالية. الصيغ المدعومة: Excel وCSV وWord ‏(.docx) وPDF نصي.");
  }
  if (extension === "pdf") throw new Error("تعذر قراءة ملف PDF؛ يبدو أن الملف تالف أو أنه ليس ملف PDF فعلياً.");
  if (extension === "docx") throw new Error("تعذر قراءة ملف Word؛ يبدو أن الملف تالف أو أنه ليس ملف .docx فعلياً.");
  if (extension === "csv") return "csv";
  if (extension === "xlsx" || extension === "xls") return "excel";
  if (extension && !["txt"].includes(extension)) {
    throw new Error(`صيغة الملف (.${extension}) غير مدعومة. الصيغ المدعومة: Excel وCSV وWord ‏(.docx) وPDF نصي.`);
  }
  // No usable extension: legacy .xls (OLE) or plain-text CSV, both read by XLSX.
  return "excel";
}

// ---------------------------------------------------------------------------
// Shared table → rows conversion (Word / PDF)
// ---------------------------------------------------------------------------

const requiredFields = ["entryNumber", "entryDate", "amount", "warehouse"] as const;

/** How many known finance columns a candidate header row contains. */
function headerScore(cells: string[]) {
  const fields = Object.keys(aliases) as AliasField[];
  return fields.filter(field => cells.some(cell => headerMatchesField(cell, field))).length;
}

function requiredHeaderScore(cells: string[]) {
  return requiredFields.filter(field => cells.some(cell => headerMatchesField(cell, field))).length;
}

/**
 * Turn a cell grid into row objects. The header is the best-matching row among
 * the first few (Word/PDF tables often carry a title row above the header);
 * rows above it and repeated header rows are skipped.
 */
function tableToRows(grid: string[][]): FinancialRow[] {
  const cleaned = grid
    .map(row => row.map(cell => text(cell).replace(/\s+/g, " ")))
    .filter(row => row.some(cell => cell !== ""));
  if (!cleaned.length) return [];

  let headerIndex = 0;
  let bestScore = -1;
  cleaned.slice(0, 5).forEach((row, index) => {
    const score = requiredHeaderScore(row) * 10 + headerScore(row);
    if (score > bestScore) {
      bestScore = score;
      headerIndex = index;
    }
  });

  const header = cleaned[headerIndex];
  const seen = new Map<string, number>();
  const keys = header.map((cell, index) => {
    const base = cell || `عمود ${index + 1}`;
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count > 1 ? `${base} (${count})` : base;
  });
  const headerKey = header.map(normalizeHeader).join("|");

  return cleaned.slice(headerIndex + 1)
    .filter(row => row.map(normalizeHeader).join("|") !== headerKey)
    .map(row => Object.fromEntries(keys.map((key, index) => [key, row[index] ?? ""])));
}

// ---------------------------------------------------------------------------
// Excel / CSV (existing pipeline)
// ---------------------------------------------------------------------------

function readWorkbookRows(buffer: Buffer, format: FinancialImportFormat): ParsedFinancialFile {
  // Arabic CSVs saved as UTF-8 without a BOM are otherwise decoded as mojibake.
  const hasBom = buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf;
  const input = format === "csv" && !hasBom
    ? Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), buffer])
    : buffer;
  let workbook: XLSXModule.WorkBook;
  try {
    workbook = XLSX.read(input, { type: "buffer", raw: false, cellDates: true });
  } catch {
    throw new Error("تعذر قراءة ملف المالية؛ يبدو أن الملف تالف أو أن صيغته غير مدعومة. الصيغ المدعومة: Excel وCSV وWord ‏(.docx) وPDF نصي.");
  }
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error("ملف المالية لا يحتوي على ورقة عمل.");
  const rows = XLSX.utils.sheet_to_json<FinancialRow>(workbook.Sheets[sheetName], { defval: "", raw: false });
  return { format, sheetName, rows };
}

// ---------------------------------------------------------------------------
// Word .docx — table extraction via mammoth's HTML output
// ---------------------------------------------------------------------------

const decodeHtmlEntities = (value: string) =>
  value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&");

const htmlCellText = (html: string) =>
  decodeHtmlEntities(html.replace(/<\/(p|div|li)>/gi, " ").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""));

function htmlTablesToGrids(html: string): string[][][] {
  const grids: string[][][] = [];
  for (const tableMatch of Array.from(html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/g))) {
    const grid: string[][] = [];
    for (const rowMatch of Array.from(tableMatch[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g))) {
      const row: string[] = [];
      for (const cellMatch of Array.from(rowMatch[1].matchAll(/<(td|th)\b([^>]*)>([\s\S]*?)<\/\1>/g))) {
        row.push(htmlCellText(cellMatch[3]));
        // Keep column alignment when a cell spans several columns.
        const colspan = Number(cellMatch[2].match(/colspan\s*=\s*"?(\d+)"?/i)?.[1] ?? 1);
        for (let extra = 1; extra < colspan; extra += 1) row.push("");
      }
      if (row.length) grid.push(row);
    }
    if (grid.length) grids.push(grid);
  }
  return grids;
}

async function readDocxRows(buffer: Buffer): Promise<ParsedFinancialFile> {
  let html: string;
  try {
    html = (await mammoth.convertToHtml({ buffer })).value;
  } catch {
    throw new Error("تعذر قراءة ملف Word ‏(.docx)؛ يبدو أن الملف تالف أو محمي بكلمة مرور.");
  }
  const grids = htmlTablesToGrids(html);
  if (!grids.length) {
    throw new Error("لم يتم العثور على أي جدول في ملف Word. يجب أن تكون سجلات المالية داخل جدول يحتوي على أعمدة: رقم القيد، التاريخ، القيمة، المستودع.");
  }
  // Pick the table whose header best matches the finance columns.
  let bestIndex = 0;
  let bestScore = -1;
  grids.forEach((grid, index) => {
    const score = Math.max(...grid.slice(0, 5).map(row => requiredHeaderScore(row) * 10 + headerScore(row)), 0);
    if (score > bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  });
  return {
    format: "docx",
    sheetName: grids.length > 1 ? `جدول Word رقم ${bestIndex + 1}` : "جدول Word",
    rows: tableToRows(grids[bestIndex]),
  };
}

// ---------------------------------------------------------------------------
// PDF — positional text extraction, columns anchored on the header line
// ---------------------------------------------------------------------------

interface PdfTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
}

/**
 * Some Arabic PDFs store glyphs in visual order using presentation forms.
 * NFKC maps them back to standard letters; reversing then restores logical
 * order, and digit runs are reversed back so numbers/dates stay intact.
 */
/** Reverse an Arabic string between visual and logical order, keeping digit runs intact. */
function reverseArabicText(value: string) {
  if (!/[\u0600-\u06ff]/.test(value)) return value;
  return Array.from(value).reverse().join("")
    .replace(/[0-9٠-٩][0-9٠-٩.,\/-]*/g, run => Array.from(run).reverse().join(""));
}

function normalizePdfText(value: string) {
  if (!/[\ufb50-\ufdff\ufe70-\ufeff]/.test(value)) return value;
  return reverseArabicText(value.normalize("NFKC"));
}

interface PdfLine {
  page: number;
  y: number;
  items: PdfTextItem[];
}

/** Group a page's text items into lines by their vertical position. */
function pdfLines(items: PdfTextItem[], page: number): PdfLine[] {
  const sorted = items
    .filter(item => item.str.trim() !== "")
    .sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: PdfLine[] = [];
  for (const item of sorted) {
    const tolerance = Math.max(2, item.fontSize * 0.5);
    const line = lines.find(candidate => Math.abs(candidate.y - item.y) <= tolerance);
    if (line) line.items.push(item);
    else lines.push({ page, y: item.y, items: [item] });
  }
  lines.forEach(line => line.items.sort((a, b) => a.x - b.x));
  return lines.sort((a, b) => b.y - a.y);
}

/**
 * Merge neighbouring items on a line into cells: a small horizontal gap is a
 * word space inside one cell, a larger gap separates table columns.
 */
function lineToCells(line: PdfLine): Array<{ text: string; center: number }> {
  const cells: Array<{ parts: PdfTextItem[] }> = [];
  for (const item of line.items) {
    const current = cells[cells.length - 1];
    const previous = current?.parts[current.parts.length - 1];
    const gap = previous ? item.x - (previous.x + previous.width) : Infinity;
    if (current && gap < Math.max(3, item.fontSize * 0.75)) current.parts.push(item);
    else cells.push({ parts: [item] });
  }
  return cells.map(({ parts }) => {
    const left = Math.min(...parts.map(part => part.x));
    const right = Math.max(...parts.map(part => part.x + part.width));
    return { text: parts.map(part => part.str).join(" "), center: (left + right) / 2 };
  });
}

async function readPdfRows(buffer: Buffer): Promise<ParsedFinancialFile> {
  let pages: PdfTextItem[][];
  try {
    const result = await extractTextItems(new Uint8Array(buffer));
    pages = result.items.map(pageItems =>
      pageItems.map(item => ({ ...item, str: normalizePdfText(item.str) })),
    );
  } catch {
    throw new Error("تعذر قراءة ملف PDF؛ يبدو أن الملف تالف أو محمي بكلمة مرور.");
  }

  const textLength = pages.reduce(
    (total, items) => total + items.reduce((sum, item) => sum + item.str.trim().length, 0),
    0,
  );
  if (textLength === 0) {
    throw new Error("يبدو أن ملف PDF ممسوح ضوئياً (صورة) ولا يحتوي على نص قابل للقراءة، والنظام لا يدعم التعرف الضوئي على الحروف (OCR). يرجى إرسال ملف PDF نصي أو ملف Excel أو Word ‏(.docx).");
  }

  // The header is the line that best matches the finance columns.
  const findHeader = (candidatePages: PdfTextItem[][]) => {
    const lines = candidatePages.flatMap((items, page) => pdfLines(items, page));
    let line: PdfLine | undefined;
    let cells: Array<{ text: string; center: number }> = [];
    let score = 0;
    for (const candidate of lines) {
      const candidateCells = lineToCells(candidate);
      const candidateScore = requiredHeaderScore(candidateCells.map(cell => cell.text)) * 10
        + headerScore(candidateCells.map(cell => cell.text));
      if (candidateScore > score) {
        score = candidateScore;
        line = candidate;
        cells = candidateCells;
      }
    }
    return { lines, line, cells, required: requiredHeaderScore(cells.map(cell => cell.text)) };
  };

  let { lines: allLines, line: headerLine, cells: headerCells, required } = findHeader(pages);
  if (required < requiredFields.length) {
    // Some producers store Arabic in logical order and the extractor returns
    // it reversed (or vice versa); if reversing makes the header readable,
    // the whole document uses that convention.
    const reversed = findHeader(
      pages.map(items => items.map(item => ({ ...item, str: reverseArabicText(item.str) }))),
    );
    if (reversed.required > required) {
      ({ lines: allLines, line: headerLine, cells: headerCells, required } = reversed);
    }
  }
  if (!headerLine || required < requiredFields.length) {
    throw new Error("لم يتم التعرف على أعمدة جدول المالية في ملف PDF. يجب أن يحتوي الجدول على عناوين أعمدة واضحة: رقم القيد، التاريخ، القيمة، المستودع. إن كان الملف صورة ممسوحة ضوئياً فلن يمكن قراءته، ويرجى إرساله بصيغة Excel أو Word ‏(.docx).");
  }

  // Column boundaries are the midpoints between neighbouring header centers.
  const columns = [...headerCells].sort((a, b) => a.center - b.center);
  const boundaries = columns.slice(1).map((column, index) => (columns[index].center + column.center) / 2);
  const columnIndexOf = (center: number) => boundaries.filter(boundary => center > boundary).length;
  const headerKey = columns.map(column => normalizeHeader(column.text)).join("|");

  const grid: string[][] = [columns.map(column => column.text)];
  for (const line of allLines) {
    // Skip everything above the header on its page (titles, letterheads);
    // later pages are read in full, minus repeated header rows.
    if (line.page < headerLine.page) continue;
    if (line.page === headerLine.page && line.y >= headerLine.y) continue;
    const cells: PdfTextItem[][] = columns.map(() => []);
    for (const item of line.items) {
      cells[columnIndexOf(item.x + item.width / 2)].push(item);
    }
    const row = cells.map(parts => {
      if (!parts.length) return "";
      // Arabic cells split into several items read right-to-left.
      const ordered = /[\u0600-\u06ff]/.test(parts.map(part => part.str).join(""))
        ? [...parts].sort((a, b) => b.x - a.x)
        : parts;
      return ordered.map(part => part.str).join(" ");
    });
    if (row.every(cell => text(cell) === "")) continue;
    if (row.map(normalizeHeader).join("|") === headerKey) continue;
    // Drop stray lines (page numbers, footers) that carry neither an entry
    // number nor an amount; real rows missing one still surface as unresolved.
    const probe = Object.fromEntries(columns.map((column, index) => [column.text, row[index] ?? ""]));
    if (!text(findValue(probe, aliases.entryNumber)) && !text(findValue(probe, aliases.amount))) continue;
    grid.push(row);
  }

  return { format: "pdf", sheetName: "جدول PDF", rows: tableToRows(grid) };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function parseFinancialFile(base64: string, filename?: string): Promise<ParsedFinancialFile> {
  const buffer = Buffer.from(base64, "base64");
  const format = detectFormat(buffer, filename);
  if (format === "docx") return readDocxRows(buffer);
  if (format === "pdf") return readPdfRows(buffer);
  return readWorkbookRows(buffer, format);
}

function validateParsedFile(parsed: ParsedFinancialFile) {
  const { sheetName, rows } = parsed;
  const first = rows[0] ?? {};
  const keys = Object.keys(first);
  const has = (field: AliasField) => keys.some(key => headerMatchesField(key, field));
  const missingColumns = requiredFields.filter(field => !has(field)).map(field => aliases[field][0]);
  const warnings: string[] = [];
  if (!has("invoiceNumber") && !has("receiptMemoNumber")) warnings.push("يجب وجود رقم فاتورة أو رقم مذكرة استلام للمطابقة.");
  if (!has("disbursementNumber")) warnings.push("لم يوجد عمود رقم أمر الصرف؛ ستبقى مطابقة أمر الصرف غير متاحة.");
  return {
    isValid: rows.length > 0 && missingColumns.length === 0,
    format: parsed.format,
    sheetName,
    totalRows: rows.length,
    columns: keys,
    sample: rows.slice(0, 10),
    missingColumns,
    warnings,
  };
}

export async function validateFinancialWorkbook(base64: string, filename?: string) {
  return validateParsedFile(await parseFinancialFile(base64, filename));
}

export async function commitFinancialWorkbook(input: { base64: string; filename: string; createdBy: number }) {
  const parsed = await parseFinancialFile(input.base64, input.filename);
  const validation = validateParsedFile(parsed);
  if (!validation.isValid) throw new Error(`ملف المالية غير صالح. الأعمدة الناقصة: ${validation.missingColumns.join("، ") || "الملف فارغ"}.`);
  const { rows } = parsed;
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  return db.transaction(async tx => {
    const [batch] = await tx.insert(importBatches).values({
      category: "finance",
      originalFilename: `FINANCE: ${input.filename}`.slice(0, 255),
      status: "validating",
      totalRows: rows.length,
      createdBy: input.createdBy,
    });
    const batchId = Number(batch.insertId);
    const warehouseRows = await tx.select({ id: warehouses.id, name: warehouses.name, code: warehouses.code }).from(warehouses);
    const warehouseByName = new Map(warehouseRows.map(row => [text(row.name).toLowerCase(), row.id]));
    const warehouseByCode = new Map(warehouseRows.map(row => [text(row.code).toLowerCase(), row.id]));
    const existing = await tx.select({ entryNumber: financialEntries.entryNumber, warehouseId: financialEntries.warehouseId }).from(financialEntries);
    const existingKeys = new Set(existing.map(row => `${row.warehouseId}|${row.entryNumber}`));
    const seen = new Set<string>();
    const pending: Array<typeof financialEntries.$inferInsert> = [];
    let skipped = 0;
    let unresolved = 0;
    const errors: string[] = [];

    rows.forEach((row, index) => {
      const entryNumber = text(findValue(row, aliases.entryNumber));
      const date = parseDate(findValue(row, aliases.entryDate));
      const amount = numberValue(findValue(row, aliases.amount));
      const warehouseName = text(findValue(row, aliases.warehouse)).toLowerCase();
      const warehouseCode = text(findValue(row, aliases.warehouseCode)).toLowerCase();
      const warehouseId = (warehouseCode && warehouseByCode.get(warehouseCode)) ?? (warehouseName && warehouseByName.get(warehouseName));
      if (!entryNumber || !date || !Number.isFinite(amount) || !warehouseId) {
        unresolved += 1;
        if (errors.length < 20) errors.push(`الصف ${index + 2}: رقم القيد أو التاريخ أو القيمة أو المستودع غير صالح.`);
        return;
      }
      const key = `${warehouseId}|${entryNumber}`;
      if (existingKeys.has(key) || seen.has(key)) { skipped += 1; return; }
      seen.add(key);
      pending.push({
        entryNumber,
        entryDate: date,
        warehouseId,
        invoiceNumber: text(findValue(row, aliases.invoiceNumber)) || null,
        disbursementNumber: text(findValue(row, aliases.disbursementNumber)) || null,
        receiptMemoNumber: text(findValue(row, aliases.receiptMemoNumber)) || null,
        referenceNumber: text(findValue(row, aliases.referenceNumber)) || null,
        amount: String(amount),
        currency: text(findValue(row, aliases.currency)) || "SYP",
        description: text(findValue(row, aliases.description)) || null,
        // The DB enum has no word/pdf value; every imported file is recorded
        // as an official finance import (shown as «استيراد المالية» in the UI).
        source: "excel",
        createdBy: input.createdBy,
      });
    });

    if (pending.length) await tx.insert(financialEntries).values(pending);
    const summary = [`جديد: ${pending.length}`, `متجاوز مكرر: ${skipped}`, `غير مرتبط/غير صالح: ${unresolved}`].join(" — ");
    await tx.update(importBatches).set({ status: "imported", importedRows: pending.length, errorSummary: `${summary}${errors.length ? ` — ${errors.join(" | ")}` : ""}`, completedAt: new Date() }).where(eq(importBatches.id, batchId));
    await tx.insert(adminAuditLogs).values({ actorId: input.createdBy, action: "import_committed", entityType: "import_batch", entityId: batchId, entityLabel: input.filename.slice(0, 255), details: `استيراد سجلات المالية (${parsed.format}): ${summary}.` });
    return { batchId, totalRows: rows.length, inserted: pending.length, skipped, unresolved, summary, errors };
  });
}
