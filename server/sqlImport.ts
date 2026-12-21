import { sql } from "drizzle-orm";
import { adminAuditLogs } from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Safe, cumulative SQL import (data-only mysqldump / phpMyAdmin exports).
 *
 * Security model — allowlist, never execute raw file content:
 * - The file is parsed by hand; nothing from it is ever sent to MySQL as SQL.
 * - Only `INSERT [IGNORE] INTO \`table\` (cols...) VALUES (...),(...);`
 *   statements are accepted, for the known tables/columns below only
 *   (exact DB names from drizzle/schema.ts; note `userwarehouses` is
 *   lowercase). Table/column names are matched case-insensitively and
 *   canonicalised to the allowlisted spelling.
 * - Values must be literals: strings, numbers, NULL, TRUE/FALSE.
 *   Subqueries, functions (NOW(), ...), expressions, hex/binary literals
 *   and placeholders are rejected.
 * - Every other statement (DROP/ALTER/DELETE/UPDATE/CREATE/TRUNCATE/
 *   REPLACE/GRANT/...) is rejected with an Arabic message, EXCEPT the
 *   harmless dump preamble statements mysqldump/phpMyAdmin emit, which are
 *   skipped silently and never executed: SET, USE, LOCK TABLES,
 *   UNLOCK TABLES, plus START TRANSACTION / BEGIN / COMMIT (phpMyAdmin).
 *   Conditional comments (/*!40101 SET ... *​/, /*!40000 ALTER TABLE ...
 *   DISABLE KEYS *​/) and -- / # / block comments are stripped.
 * - Commit re-builds parameterised `INSERT IGNORE` statements (identifiers
 *   from the allowlist via sql.identifier, values as bound parameters), so
 *   duplicates are skipped and historical rows are never deleted or
 *   updated — consistent with the existing cumulative import.
 *
 * Notes for callers:
 * - This is admin-only functionality: a dump may contain `users` rows with
 *   passwordHash/role. The router must gate preview/commit to admins.
 * - No importBatches row is written (its category enum has no "sql" value);
 *   instead an adminAuditLogs row is written inside the same transaction
 *   (action=import_committed, entityType=import_batch, entityId=0,
 *   entityLabel=filename, details=summary).
 * - Export hint for users: data only, with column names, e.g.
 *   mysqldump --no-create-info --complete-insert, or phpMyAdmin
 *   "Data only" export. INSERT without a column list is rejected.
 * - Number literals: safe integers become JS numbers; decimals/exponents
 *   keep their literal string form so DECIMAL precision is preserved
 *   (MySQL coerces the bound string parameter). TRUE/FALSE become booleans.
 */

export const MAX_SQL_IMPORT_ROWS = 100_000;
const MAX_ERRORS = 50;
const SAMPLE_ROWS_PER_TABLE = 5;
const SAMPLE_STRING_MAX = 120;
const INSERT_CHUNK_ROWS = 200;

/** Known tables -> allowed DB column names (exact names from drizzle/schema.ts). */
export const KNOWN_TABLES: Readonly<Record<string, readonly string[]>> = {
  users: ["id", "openId", "name", "email", "username", "passwordHash", "authVersion", "loginMethod", "role", "createdAt", "updatedAt", "lastSignedIn"],
  warehouses: ["id", "code", "name", "kind", "isActive", "notes", "createdAt", "updatedAt"],
  userwarehouses: ["id", "userId", "warehouseId", "assignedBy", "assignedAt"],
  parties: ["id", "legacyNumber", "name", "type", "phone", "address", "isActive", "createdAt", "updatedAt"],
  colleges: ["id", "code", "name", "notes", "isActive", "createdAt", "updatedAt"],
  materials: ["id", "code", "name", "description", "unit", "barcode", "minimumStock", "isActive", "createdAt", "updatedAt"],
  inventoryBalances: ["id", "materialId", "warehouseId", "partyId", "openingQuantity", "onHandQuantity", "reservedQuantity", "updatedAt"],
  memos: ["id", "type", "memoNumber", "sourceMemoNumber", "status", "warehouseId", "partyId", "relatedMemoId", "folderNumber", "orderNumber", "orderDate", "invoiceNumber", "invoiceDate", "referenceNumber", "referenceDate", "memoDate", "notes", "createdBy", "reviewedBy", "approvedBy", "reviewedAt", "approvedAt", "printedAt", "createdAt", "updatedAt"],
  memoItems: ["id", "memoId", "materialId", "quantity", "unitPrice", "notes", "createdAt"],
  stockMovements: ["id", "materialId", "warehouseId", "partyId", "memoId", "memoItemId", "movementType", "quantityIn", "quantityOut", "occurredAt", "createdBy", "createdAt"],
  importBatches: ["id", "category", "originalFilename", "storageKey", "status", "totalRows", "importedRows", "errorSummary", "createdBy", "createdAt", "completedAt"],
  adminAuditLogs: ["id", "actorId", "action", "entityType", "entityId", "entityLabel", "details", "createdAt"],
  financialEntries: ["id", "entryNumber", "entryDate", "warehouseId", "invoiceNumber", "disbursementNumber", "receiptMemoNumber", "referenceNumber", "amount", "currency", "description", "source", "createdBy", "createdAt"],
  memoReconciliations: ["id", "memoId", "financialEntryId", "status", "differenceAmount", "matchedBy", "matchedAt", "notes", "createdAt"],
};

/** FK-safe insertion order for commit (parents before children). */
export const SQL_IMPORT_TABLE_ORDER: readonly string[] = [
  "users",
  "warehouses",
  "parties",
  "colleges",
  "materials",
  "userwarehouses",
  "memos",
  "memoItems",
  "inventoryBalances",
  "stockMovements",
  "financialEntries",
  "memoReconciliations",
  "importBatches",
  "adminAuditLogs",
];

const TABLE_BY_LOWER = new Map(Object.keys(KNOWN_TABLES).map(name => [name.toLowerCase(), name]));
const COLUMNS_BY_TABLE = new Map(
  Object.entries(KNOWN_TABLES).map(([table, columns]) => [
    table,
    new Map(columns.map(column => [column.toLowerCase(), column])),
  ]),
);

export interface SqlImportStatement {
  table: string;
  columns: string[];
  rows: Record<string, unknown>[];
}

export interface SqlImportTableSummary {
  table: string;
  rowCount: number;
  /** First rows for display only: max 5, long strings truncated. */
  sample: Record<string, unknown>[];
}

export interface SqlImportParseResult {
  statements: SqlImportStatement[];
  tables: SqlImportTableSummary[];
  totalRows: number;
  errors: string[];
}

export interface SqlImportPreview {
  isValid: boolean;
  totalRows: number;
  tables: SqlImportTableSummary[];
  errors: string[];
}

export interface SqlImportCommitTableResult {
  table: string;
  total: number;
  inserted: number;
  skipped: number;
}

export interface SqlImportCommitResult {
  inserted: number;
  skipped: number;
  totalRows: number;
  summary: string;
  tables: SqlImportCommitTableResult[];
}

// ---------------------------------------------------------------------------
// Statement splitting + comment stripping
// ---------------------------------------------------------------------------

/**
 * Split into statements on ";" outside strings/backticks, stripping
 * -- / # line comments, block comments and mysqldump conditional comments
 * (/*!...*​/). String literals are preserved verbatim for the value parser.
 */
function splitStatements(text: string, errors: string[]): string[] {
  const source = text.replace(/^\uFEFF/, "");
  const statements: string[] = [];
  let current = "";
  let i = 0;
  const push = () => {
    if (current.trim()) statements.push(current);
    current = "";
  };
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1] ?? "";

    // Line comments: "--" must be followed by whitespace/control (MySQL rule,
    // so "1--2" stays an expression and gets rejected later, not a comment).
    if ((ch === "-" && next === "-" && /[\s\u0000-\u001f]/.test(source[i + 2] ?? "\n")) || ch === "#") {
      while (i < source.length && source[i] !== "\n") i += 1;
      current += " ";
      continue;
    }
    // Block + conditional comments.
    if (ch === "/" && next === "*") {
      const end = source.indexOf("*/", i + 2);
      if (end === -1) {
        errors.push("تعليق /* غير مغلق في ملف SQL؛ الملف قد يكون مقطوعًا أو تالفًا.");
        i = source.length;
        break;
      }
      current += " ";
      i = end + 2;
      continue;
    }
    // Quoted string: copy verbatim, honouring backslash and doubled-quote escapes.
    if (ch === "'" || ch === '"') {
      const quote = ch;
      let j = i + 1;
      let closed = false;
      while (j < source.length) {
        const c = source[j];
        if (c === "\\") { j += 2; continue; }
        if (c === quote) {
          if (source[j + 1] === quote) { j += 2; continue; }
          closed = true;
          j += 1;
          break;
        }
        j += 1;
      }
      if (!closed) {
        errors.push("نص مقتبس غير مغلق في ملف SQL؛ الملف قد يكون مقطوعًا أو تالفًا.");
        current += source.slice(i);
        i = source.length;
        break;
      }
      current += source.slice(i, j);
      i = j;
      continue;
    }
    // Backtick identifier: copy verbatim (`` is an escaped backtick).
    if (ch === "`") {
      let j = i + 1;
      let closed = false;
      while (j < source.length) {
        if (source[j] === "`") {
          if (source[j + 1] === "`") { j += 2; continue; }
          closed = true;
          j += 1;
          break;
        }
        j += 1;
      }
      if (!closed) {
        errors.push("اسم جدول/عمود بين علامتي ` غير مغلق في ملف SQL؛ الملف قد يكون مقطوعًا أو تالفًا.");
        current += source.slice(i);
        i = source.length;
        break;
      }
      current += source.slice(i, j);
      i = j;
      continue;
    }
    if (ch === ";") {
      push();
      i += 1;
      continue;
    }
    current += ch;
    i += 1;
  }
  push();
  return statements;
}

// ---------------------------------------------------------------------------
// Tokenizer for a single statement
// ---------------------------------------------------------------------------

type Token =
  | { kind: "ident"; value: string; quoted: boolean }
  | { kind: "string"; value: string }
  | { kind: "number"; value: string }
  | { kind: "punct"; value: string };

function decodeStringLiteral(raw: string): string {
  // raw includes the surrounding quotes.
  const quote = raw[0];
  const body = raw.slice(1, -1);
  let out = "";
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (ch === "\\" && i + 1 < body.length) {
      const esc = body[i + 1];
      i += 1;
      switch (esc) {
        case "n": out += "\n"; break;
        case "r": out += "\r"; break;
        case "t": out += "\t"; break;
        case "0": out += "\0"; break;
        case "b": out += "\b"; break;
        case "Z": out += "\u001a"; break;
        // MySQL keeps the backslash for \% and \_ (LIKE patterns).
        case "%": out += "\\%"; break;
        case "_": out += "\\_"; break;
        default: out += esc; break; // \' \" \\ and any other escaped char
      }
      continue;
    }
    if (ch === quote && body[i + 1] === quote) {
      out += quote;
      i += 1;
      continue;
    }
    out += ch;
  }
  return out;
}

function tokenize(statement: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < statement.length) {
    const ch = statement[i];
    if (/\s/.test(ch)) { i += 1; continue; }
    if (ch === "`") {
      let j = i + 1;
      let value = "";
      while (j < statement.length) {
        if (statement[j] === "`") {
          if (statement[j + 1] === "`") { value += "`"; j += 2; continue; }
          j += 1;
          break;
        }
        value += statement[j];
        j += 1;
      }
      tokens.push({ kind: "ident", value, quoted: true });
      i = j;
      continue;
    }
    if (ch === "'" || ch === '"') {
      let j = i + 1;
      while (j < statement.length) {
        const c = statement[j];
        if (c === "\\") { j += 2; continue; }
        if (c === ch) {
          if (statement[j + 1] === ch) { j += 2; continue; }
          j += 1;
          break;
        }
        j += 1;
      }
      tokens.push({ kind: "string", value: decodeStringLiteral(statement.slice(i, j)) });
      i = j;
      continue;
    }
    // Hex literal 0x... -> number token flagged by its raw form, rejected later.
    if (ch === "0" && (statement[i + 1] === "x" || statement[i + 1] === "X")) {
      let j = i + 2;
      while (j < statement.length && /[0-9a-fA-F]/.test(statement[j])) j += 1;
      tokens.push({ kind: "number", value: statement.slice(i, j) });
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(statement[i + 1] ?? ""))) {
      const match = /^(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?/.exec(statement.slice(i));
      const raw = match?.[0] ?? ch;
      tokens.push({ kind: "number", value: raw });
      i += raw.length;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < statement.length && /[A-Za-z0-9_$]/.test(statement[j])) j += 1;
      tokens.push({ kind: "ident", value: statement.slice(i, j), quoted: false });
      i = j;
      continue;
    }
    tokens.push({ kind: "punct", value: ch });
    i += 1;
  }
  return tokens;
}

// ---------------------------------------------------------------------------
// INSERT parsing
// ---------------------------------------------------------------------------

class StatementError extends Error {}

function isKeyword(token: Token | undefined, keyword: string): boolean {
  return token?.kind === "ident" && !token.quoted && token.value.toUpperCase() === keyword;
}

function describeToken(token: Token | undefined): string {
  if (!token) return "نهاية العبارة";
  return `«${token.value.slice(0, 40)}»`;
}

const NOT_ALLOWED_HINT =
  "يُسمح فقط بعبارات INSERT INTO ... VALUES لإضافة صفوف جديدة دون حذف أو تعديل البيانات الحالية. " +
  "صدّر البيانات فقط مع أسماء الأعمدة (mysqldump --no-create-info --complete-insert أو تصدير phpMyAdmin للبيانات فقط) ثم أعد المحاولة.";

function parseInsert(tokens: Token[], statementNumber: number): SqlImportStatement {
  let pos = 0;
  const peek = () => tokens[pos];
  const fail = (message: string): never => {
    throw new StatementError(`العبارة رقم ${statementNumber}: ${message}`);
  };

  pos += 1; // INSERT
  if (isKeyword(peek(), "IGNORE")) pos += 1;
  if (!isKeyword(peek(), "INTO")) {
    fail(`عبارة INSERT غير مدعومة قرب ${describeToken(peek())}؛ الصيغة المسموحة هي INSERT [IGNORE] INTO \`table\` (cols...) VALUES (...).`);
  }
  pos += 1; // INTO

  // Table name, optionally db-qualified (`db`.`table`); db part is ignored,
  // the table itself must be on the allowlist.
  const tableToken = peek();
  if (tableToken?.kind !== "ident") fail(`يُتوقّع اسم جدول بعد INTO، وُجد ${describeToken(tableToken)}.`);
  pos += 1;
  let rawTable = (tableToken as { value: string }).value;
  if (peek()?.kind === "punct" && peek()?.value === ".") {
    pos += 1;
    const qualified = peek();
    if (qualified?.kind !== "ident") fail(`اسم جدول مؤهّل غير صالح قرب ${describeToken(qualified)}.`);
    rawTable = (qualified as { value: string }).value;
    pos += 1;
  }
  const table = TABLE_BY_LOWER.get(rawTable.toLowerCase());
  if (!table) {
    fail(`جدول غير معروف «${rawTable}»؛ الاستيراد مسموح فقط لجداول النظام المعروفة (${Object.keys(KNOWN_TABLES).join("، ")}).`);
  }
  const allowedColumns = COLUMNS_BY_TABLE.get(table as string) as Map<string, string>;

  // Explicit column list is required.
  if (!(peek()?.kind === "punct" && peek()?.value === "(")) {
    fail(`عبارة INSERT في جدول «${table}» بلا قائمة أعمدة؛ أعد التصدير مع أسماء الأعمدة (--complete-insert) حتى يمكن التحقق من كل عمود.`);
  }
  pos += 1;
  const columns: string[] = [];
  const seenColumns = new Set<string>();
  for (;;) {
    const colToken = peek();
    if (colToken?.kind !== "ident") fail(`يُتوقّع اسم عمود في قائمة أعمدة «${table}»، وُجد ${describeToken(colToken)}.`);
    pos += 1;
    const canonical = allowedColumns.get((colToken as { value: string }).value.toLowerCase());
    if (!canonical) {
      fail(`عمود غير معروف «${(colToken as { value: string }).value}» في جدول «${table}»؛ الأعمدة المسموحة: ${KNOWN_TABLES[table as string].join("، ")}.`);
    }
    if (seenColumns.has(canonical as string)) fail(`العمود «${canonical}» مكرر في قائمة أعمدة «${table}».`);
    seenColumns.add(canonical as string);
    columns.push(canonical as string);
    if (peek()?.kind === "punct" && peek()?.value === ",") { pos += 1; continue; }
    if (peek()?.kind === "punct" && peek()?.value === ")") { pos += 1; break; }
    fail(`يُتوقّع «,» أو «)» في قائمة أعمدة «${table}»، وُجد ${describeToken(peek())}.`);
  }

  if (!isKeyword(peek(), "VALUES") && !isKeyword(peek(), "VALUE")) {
    fail(`يُتوقّع VALUES بعد قائمة أعمدة «${table}»، وُجد ${describeToken(peek())}؛ عبارات INSERT ... SELECT / SET غير مسموحة.`);
  }
  pos += 1;

  const parseValue = (): unknown => {
    const token = peek();
    if (!token) fail("قيمة مفقودة في VALUES (العبارة مقطوعة).");
    // Signed number.
    if (token.kind === "punct" && (token.value === "-" || token.value === "+")) {
      const sign = token.value === "-" ? -1 : 1;
      pos += 1;
      const num = peek();
      if (num?.kind !== "number" || /^0[xX]/.test(num.value)) {
        fail(`إشارة «${token.value}» متبوعة بقيمة غير رقمية ${describeToken(num)}؛ التعبيرات غير مسموحة، القيم الحرفية فقط.`);
      }
      pos += 1;
      return numberValue((num as { value: string }).value, sign);
    }
    if (token.kind === "string") { pos += 1; return token.value; }
    if (token.kind === "number") {
      if (/^0[xX]/.test(token.value)) {
        fail(`قيمة ست عشرية «${token.value.slice(0, 40)}» غير مسموحة؛ لا توجد أعمدة ثنائية في النظام.`);
      }
      pos += 1;
      return numberValue(token.value, 1);
    }
    if (token.kind === "ident" && !token.quoted) {
      const upper = token.value.toUpperCase();
      if (upper === "NULL") { pos += 1; return null; }
      if (upper === "TRUE") { pos += 1; return true; }
      if (upper === "FALSE") { pos += 1; return false; }
      // Charset introducers _utf8mb4'...' / N'...' are plain strings.
      if ((token.value.startsWith("_") || upper === "N") && tokens[pos + 1]?.kind === "string") {
        const value = (tokens[pos + 1] as { value: string }).value;
        pos += 2;
        return value;
      }
      if (upper === "X" || upper === "B") {
        fail(`قيمة ثنائية/ست عشرية ${upper}'...' غير مسموحة؛ لا توجد أعمدة ثنائية في النظام.`);
      }
      if (tokens[pos + 1]?.kind === "punct" && tokens[pos + 1]?.value === "(") {
        fail(`دالة «${token.value}(...)» غير مسموحة في القيم؛ القيم الحرفية فقط (نصوص وأرقام وNULL).`);
      }
      fail(`قيمة غير مسموحة ${describeToken(token)}؛ القيم الحرفية فقط (نصوص وأرقام وNULL وTRUE/FALSE)، دون تعبيرات أو استعلامات فرعية أو قيم افتراضية.`);
    }
    if (token.kind === "punct" && token.value === "(") {
      fail("استعلام فرعي أو تعبير بين قوسين غير مسموح في القيم؛ القيم الحرفية فقط.");
    }
    return fail(`قيمة غير مسموحة ${describeToken(token)}؛ القيم الحرفية فقط (نصوص وأرقام وNULL وTRUE/FALSE).`);
  };

  function numberValue(raw: string, sign: 1 | -1): unknown {
    if (/^[0-9]+$/.test(raw)) {
      const value = sign * Number(raw);
      // Preserve precision of huge integers as a literal string parameter.
      return Number.isSafeInteger(value) ? value : `${sign < 0 ? "-" : ""}${raw}`;
    }
    // Decimal/exponent: keep literal string form for DECIMAL precision.
    return `${sign < 0 ? "-" : ""}${raw}`;
  }

  const rows: Record<string, unknown>[] = [];
  for (;;) {
    if (!(peek()?.kind === "punct" && peek()?.value === "(")) {
      fail(`يُتوقّع صف قيم بين قوسين في INSERT إلى «${table}»، وُجد ${describeToken(peek())}.`);
    }
    pos += 1;
    const values: unknown[] = [];
    if (peek()?.kind === "punct" && peek()?.value === ")") {
      pos += 1;
    } else {
      for (;;) {
        values.push(parseValue());
        if (peek()?.kind === "punct" && peek()?.value === ",") { pos += 1; continue; }
        if (peek()?.kind === "punct" && peek()?.value === ")") { pos += 1; break; }
        fail(`يُتوقّع «,» أو «)» بعد قيمة في صف من «${table}»، وُجد ${describeToken(peek())}؛ التعبيرات والعوامل غير مسموحة.`);
      }
    }
    if (values.length !== columns.length) {
      fail(`صف في «${table}» فيه ${values.length} قيمة بينما قائمة الأعمدة فيها ${columns.length} عمودًا.`);
    }
    const row: Record<string, unknown> = {};
    columns.forEach((column, index) => { row[column] = values[index]; });
    rows.push(row);
    if (peek()?.kind === "punct" && peek()?.value === ",") { pos += 1; continue; }
    break;
  }

  if (pos < tokens.length) {
    if (isKeyword(peek(), "ON")) {
      fail("عبارة ON DUPLICATE KEY UPDATE غير مسموحة لأنها تعدّل صفوفًا تاريخية؛ الاستيراد تراكمي يضيف الجديد ويتجاوز المكرر فقط.");
    }
    fail(`محتوى زائد بعد نهاية INSERT إلى «${table}» قرب ${describeToken(peek())}.`);
  }

  return { table: table as string, columns, rows };
}

/** Harmless dump preamble statements: skipped silently, never executed. */
function isBenignPreamble(tokens: Token[]): boolean {
  if (isKeyword(tokens[0], "SET") || isKeyword(tokens[0], "USE")) return true;
  if (isKeyword(tokens[0], "LOCK") && isKeyword(tokens[1], "TABLES")) return true;
  if (isKeyword(tokens[0], "UNLOCK") && isKeyword(tokens[1], "TABLES")) return true;
  // phpMyAdmin wraps data exports in a transaction; we run our own.
  if (isKeyword(tokens[0], "START") && isKeyword(tokens[1], "TRANSACTION")) return true;
  if (isKeyword(tokens[0], "BEGIN") || isKeyword(tokens[0], "COMMIT")) return true;
  return false;
}

function truncateSampleRow(row: Record<string, unknown>): Record<string, unknown> {
  const sample: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    sample[key] = typeof value === "string" && value.length > SAMPLE_STRING_MAX
      ? `${value.slice(0, SAMPLE_STRING_MAX)}…`
      : value;
  }
  return sample;
}

/**
 * Parse SQL dump text. Never throws for bad input: problems are collected in
 * `errors` (Arabic, capped) and offending statements are skipped.
 */
export function parseSqlImport(text: string): SqlImportParseResult {
  const errors: string[] = [];
  const addError = (message: string) => {
    if (errors.length < MAX_ERRORS) errors.push(message);
    else if (errors.length === MAX_ERRORS) errors.push("… وتوجد أخطاء إضافية لم تُعرض؛ صحّح الملف ثم أعد المحاولة.");
  };

  const rawStatements = splitStatements(text ?? "", errors);
  const statements: SqlImportStatement[] = [];
  let totalRows = 0;
  let capExceeded = false;

  rawStatements.forEach((raw, index) => {
    if (capExceeded) return;
    const tokens = tokenize(raw);
    if (!tokens.length) return;
    if (isBenignPreamble(tokens)) return;
    if (!isKeyword(tokens[0], "INSERT")) {
      const keyword = tokens[0].kind === "ident" ? tokens[0].value.toUpperCase() : tokens[0].value;
      addError(`العبارة رقم ${index + 1}: عبارة «${keyword}» غير مسموحة في استيراد SQL؛ ${NOT_ALLOWED_HINT}`);
      return;
    }
    try {
      const statement = parseInsert(tokens, index + 1);
      totalRows += statement.rows.length;
      if (totalRows > MAX_SQL_IMPORT_ROWS) {
        capExceeded = true;
        addError(`تجاوز الملف الحد الأقصى المسموح (${MAX_SQL_IMPORT_ROWS.toLocaleString("en-US")} صف)؛ قسّم الملف إلى أجزاء أصغر ثم استوردها تباعًا.`);
        return;
      }
      statements.push(statement);
    } catch (error) {
      addError(error instanceof Error ? error.message : String(error));
    }
  });

  if (totalRows === 0 && errors.length === 0) {
    errors.push("لا توجد أي صفوف INSERT في الملف؛ تأكد أن التصدير يحتوي بيانات (وليس بنية الجداول فقط).");
  }

  const tables: SqlImportTableSummary[] = [];
  const byTable = new Map<string, SqlImportTableSummary>();
  for (const statement of statements) {
    let summary = byTable.get(statement.table);
    if (!summary) {
      summary = { table: statement.table, rowCount: 0, sample: [] };
      byTable.set(statement.table, summary);
      tables.push(summary);
    }
    summary.rowCount += statement.rows.length;
    for (const row of statement.rows) {
      if (summary.sample.length >= SAMPLE_ROWS_PER_TABLE) break;
      summary.sample.push(truncateSampleRow(row));
    }
  }

  return { statements, tables, totalRows, errors };
}

function decodeBase64Utf8(base64: string): { text: string; errors: string[] } {
  const cleaned = (base64 ?? "")
    .replace(/^data:[^;]*;base64,/i, "")
    .replace(/\s+/g, "");
  const text = Buffer.from(cleaned, "base64").toString("utf8");
  const errors: string[] = [];
  if (text.includes("\uFFFD")) {
    errors.push("يبدو أن الملف ليس بترميز UTF-8؛ أعد التصدير بترميز utf8mb4 حتى لا تتلف النصوص العربية.");
  }
  return { text, errors };
}

/** Preview a base64-encoded .sql file without touching the database. */
export function previewSqlImport(base64: string): SqlImportPreview {
  const { text, errors: decodeErrors } = decodeBase64Utf8(base64);
  const parsed = parseSqlImport(text);
  const errors = [...decodeErrors, ...parsed.errors];
  return {
    isValid: errors.length === 0 && parsed.totalRows > 0,
    totalRows: parsed.totalRows,
    tables: parsed.tables,
    errors,
  };
}

function affectedRowsOf(result: unknown): number {
  const header = Array.isArray(result) ? result[0] : result;
  const affected = (header as { affectedRows?: unknown } | null)?.affectedRows;
  return typeof affected === "number" && Number.isFinite(affected) ? affected : 0;
}

/**
 * Commit a base64-encoded .sql file cumulatively: INSERT IGNORE in FK-safe
 * table order, chunked, inside one transaction, with an audit log row.
 * Duplicates are skipped; nothing is deleted or updated. Any DB error
 * (e.g. FK violation) rolls the whole import back.
 */
export async function commitSqlImport(input: {
  base64: string;
  filename: string;
  createdBy: number;
}): Promise<SqlImportCommitResult> {
  const { text, errors: decodeErrors } = decodeBase64Utf8(input.base64);
  const parsed = parseSqlImport(text);
  const errors = [...decodeErrors, ...parsed.errors];
  if (errors.length) {
    throw new Error(`لا يمكن اعتماد ملف SQL قبل معالجة الأخطاء التالية: ${errors.slice(0, 5).join(" ")}`);
  }

  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  const statementsByTable = new Map<string, SqlImportStatement[]>();
  for (const statement of parsed.statements) {
    const list = statementsByTable.get(statement.table) ?? [];
    list.push(statement);
    statementsByTable.set(statement.table, list);
  }

  try {
    return await db.transaction(async tx => {
      const tables: SqlImportCommitTableResult[] = [];
      let inserted = 0;

      for (const table of SQL_IMPORT_TABLE_ORDER) {
        const tableStatements = statementsByTable.get(table);
        if (!tableStatements?.length) continue;
        let tableTotal = 0;
        let tableInserted = 0;
        for (const statement of tableStatements) {
          tableTotal += statement.rows.length;
          for (let offset = 0; offset < statement.rows.length; offset += INSERT_CHUNK_ROWS) {
            const chunk = statement.rows.slice(offset, offset + INSERT_CHUNK_ROWS);
            const columnList = sql.join(statement.columns.map(column => sql.identifier(column)), sql`, `);
            const valueRows = sql.join(
              chunk.map(row => sql`(${sql.join(statement.columns.map(column => sql`${row[column] ?? null}`), sql`, `)})`),
              sql`, `,
            );
            const result = await tx.execute(
              sql`INSERT IGNORE INTO ${sql.identifier(table)} (${columnList}) VALUES ${valueRows}`,
            );
            tableInserted += affectedRowsOf(result);
          }
        }
        inserted += tableInserted;
        tables.push({ table, total: tableTotal, inserted: tableInserted, skipped: tableTotal - tableInserted });
      }

      const skipped = parsed.totalRows - inserted;
      const perTable = tables
        .map(entry => `${entry.table}: جديد ${entry.inserted} / متجاوز ${entry.skipped}`)
        .join("؛ ");
      const summary = `جديد: ${inserted} — متجاوز (مكرر): ${skipped} — الإجمالي: ${parsed.totalRows}`;

      // No importBatches row: its category enum has no "sql" value.
      await tx.insert(adminAuditLogs).values({
        actorId: input.createdBy,
        action: "import_committed",
        entityType: "import_batch",
        entityId: 0,
        entityLabel: (input.filename || "sql-import.sql").slice(0, 255),
        details: `اعتماد استيراد SQL تراكمي من «${input.filename}»: ${summary}. ${perTable}`,
      });

      return { inserted, skipped, totalRows: parsed.totalRows, summary, tables };
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`فشل استيراد SQL ولم يتم حفظ أي تغيير (تم التراجع عن العملية كاملة): ${message}`);
  }
}
