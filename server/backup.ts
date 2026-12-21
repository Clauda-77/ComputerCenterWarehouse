import { desc, like, sql } from "drizzle-orm";
import { adminAuditLogs } from "../drizzle/schema";
import type { getDb } from "./db";

/**
 * Full-database SQL backup (bundle 1) — no schema change.
 *
 * The dump is generated table-by-table from information_schema, so it covers
 * every BASE TABLE in the current database (including tables added later)
 * without hard-coding the schema. It contains data only: no host, user or
 * password is ever written into the file.
 *
 * Caveats:
 * - The dump is not a transactionally consistent snapshot (queries may run
 *   on different pooled connections); take backups during a quiet period.
 * - Date/time values are emitted in UTC and the dump sets
 *   `time_zone = '+00:00'`, which is correct for TIMESTAMP columns (all
 *   date columns in this schema). A naive DATETIME column would be shifted
 *   by the server offset on restore.
 */

export type BackupDb = NonNullable<Awaited<ReturnType<typeof getDb>>>;

/** A backup is overdue once it is older than this many days. */
export const BACKUP_OVERDUE_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;
const SELECT_CHUNK_SIZE = 1000;
const INSERT_BATCH_SIZE = 100;
const TABLE_NAME_PATTERN = /^[A-Za-z0-9_]+$/;

/**
 * Marker stored at the start of adminAuditLogs.details for backup entries.
 *
 * Enum limitation (no schema change allowed): adminAuditLogs.action and
 * .entityType have no "backup" value, so recordBackupAudit reuses
 * action='import_committed' / entityType='import_batch' / entityId=0 and
 * identifies backup rows solely by this marker prefix in `details`.
 * The marker deliberately contains no LIKE wildcards (% or _).
 */
export const BACKUP_AUDIT_MARKER = "CCW-BACKUP:";

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

const pad2 = (value: number) => String(value).padStart(2, "0");

/** `ccw-backup-YYYYMMDD-HHmmss.sql` in server-local time. */
export function backupFilename(now: Date = new Date()): string {
  const date = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
  const time = `${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
  return `ccw-backup-${date}-${time}.sql`;
}

/** True when no backup was ever recorded, or the last one is > 7 days old. */
export function isBackupOverdue(
  lastBackupAt: Date | null | undefined,
  now: Date = new Date()
): boolean {
  if (!lastBackupAt) return true;
  const last = lastBackupAt.getTime();
  if (Number.isNaN(last)) return true;
  return now.getTime() - last > BACKUP_OVERDUE_DAYS * DAY_MS;
}

/** Quote a MySQL identifier with backticks, doubling any embedded backtick. */
export function quoteIdent(name: string): string {
  if (!name || name.includes("\0")) {
    throw new Error(`Invalid SQL identifier: ${JSON.stringify(name)}`);
  }
  return `\`${name.replace(/`/g, "``")}\``;
}

// Double quotes need no escaping inside a single-quoted MySQL string.
const STRING_ESCAPES: Record<string, string> = {
  "\\": "\\\\",
  "'": "\\'",
  "\n": "\\n",
  "\r": "\\r",
  "\t": "\\t",
  "\0": "\\0",
  "\x1a": "\\Z",
};

function quoteString(value: string): string {
  return `'${value.replace(/[\\'\n\r\t\0\x1a]/g, ch => STRING_ESCAPES[ch])}'`;
}

function formatDate(value: Date): string {
  if (Number.isNaN(value.getTime())) {
    throw new Error("Cannot format an invalid Date as a SQL value.");
  }
  const base =
    `${value.getUTCFullYear()}-${pad2(value.getUTCMonth() + 1)}-${pad2(value.getUTCDate())} ` +
    `${pad2(value.getUTCHours())}:${pad2(value.getUTCMinutes())}:${pad2(value.getUTCSeconds())}`;
  const ms = value.getUTCMilliseconds();
  return `'${ms ? `${base}.${String(ms).padStart(3, "0")}` : base}'`;
}

/**
 * Format a JS value as a MySQL literal for the dump.
 * Handles null/undefined, boolean, number, bigint, Date (UTC), string,
 * Buffer/Uint8Array (hex literal) and plain objects/arrays (JSON text).
 * Throws on non-finite numbers and invalid dates rather than silently
 * writing a corrupt dump.
 */
export function formatSqlValue(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error(`Cannot format non-finite number as a SQL value: ${value}`);
    }
    return String(value);
  }
  if (typeof value === "bigint") return value.toString();
  if (value instanceof Date) return formatDate(value);
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) {
    return `X'${Buffer.from(value).toString("hex")}'`;
  }
  if (typeof value === "string") return quoteString(value);
  if (typeof value === "object") return quoteString(JSON.stringify(value));
  return quoteString(String(value));
}

/**
 * Build one multi-row INSERT statement.
 * Rows may be positional arrays aligned with `columns`, or record objects
 * keyed by column name. Returns "" when there are no rows.
 */
export function buildInsertStatement(
  table: string,
  columns: readonly string[],
  rows: readonly (readonly unknown[] | Record<string, unknown>)[]
): string {
  if (columns.length === 0) {
    throw new Error(`Cannot build INSERT for ${table}: no columns.`);
  }
  if (rows.length === 0) return "";
  const tuples = rows.map(row => {
    const values = Array.isArray(row)
      ? row
      : columns.map(column => (row as Record<string, unknown>)[column]);
    if (values.length !== columns.length) {
      throw new Error(
        `Cannot build INSERT for ${table}: row has ${values.length} values for ${columns.length} columns.`
      );
    }
    return `(${values.map(formatSqlValue).join(", ")})`;
  });
  return `INSERT INTO ${quoteIdent(table)} (${columns.map(quoteIdent).join(", ")}) VALUES ${tuples.join(", ")};`;
}

// ---------------------------------------------------------------------------
// Audit trail (reuses adminAuditLogs; see BACKUP_AUDIT_MARKER note above)
// ---------------------------------------------------------------------------

/** Record a completed backup in adminAuditLogs. */
export async function recordBackupAudit(
  db: BackupDb,
  actorId: number,
  filename: string
): Promise<void> {
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  await db.insert(adminAuditLogs).values({
    actorId,
    // No backup value exists in the action/entityType enums (no schema
    // change), so reuse the closest existing values and mark `details`.
    action: "import_committed",
    entityType: "import_batch",
    entityId: 0,
    entityLabel: filename.slice(0, 255),
    details: `${BACKUP_AUDIT_MARKER} ${filename}`,
  });
}

/** When the most recent recorded backup happened, or null if never. */
export async function getLastBackupAt(
  db: BackupDb | null | undefined
): Promise<Date | null> {
  if (!db) return null;
  const [row] = await db
    .select({ createdAt: adminAuditLogs.createdAt })
    .from(adminAuditLogs)
    .where(like(adminAuditLogs.details, `${BACKUP_AUDIT_MARKER}%`))
    .orderBy(desc(adminAuditLogs.createdAt), desc(adminAuditLogs.id))
    .limit(1);
  if (!row?.createdAt) return null;
  const date =
    row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt);
  return Number.isNaN(date.getTime()) ? null : date;
}

// ---------------------------------------------------------------------------
// Dump generation
// ---------------------------------------------------------------------------

/**
 * Normalize a raw execute() result to a rows array.
 * mysql2 via drizzle returns `[rows, fields]`; some drivers return the rows
 * array directly (rows are objects, so an array first element means tuple).
 */
function unwrapRows(result: unknown): Record<string, unknown>[] {
  if (Array.isArray(result)) {
    if (result.length > 0 && Array.isArray(result[0])) {
      return result[0] as Record<string, unknown>[];
    }
    return result as Record<string, unknown>[];
  }
  if (result && typeof result === "object" && "rows" in result) {
    const rows = (result as { rows: unknown }).rows;
    if (Array.isArray(rows)) return rows as Record<string, unknown>[];
  }
  return [];
}

export interface BackupResult {
  tables: number;
  rows: number;
}

/**
 * Stream a full SQL dump through `write` (awaited per chunk, so callers can
 * pipe it to an HTTP response or file with backpressure).
 * Returns the number of tables and data rows written.
 */
export async function generateBackupSql(
  db: Pick<BackupDb, "execute">,
  write: (chunk: string) => void | Promise<void>,
  now: Date = new Date()
): Promise<BackupResult> {
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  await write(
    [
      "-- CCW database backup",
      `-- Generated: ${now.toISOString()}`,
      "-- Full structure + data dump. Contains no credentials.",
      "-- Restore into an empty database, e.g.: mysql -u <user> -p <database> < this-file.sql",
      "SET NAMES utf8mb4;",
      "SET time_zone = '+00:00';",
      "SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';",
      "SET FOREIGN_KEY_CHECKS = 0;",
      "SET UNIQUE_CHECKS = 0;",
      "",
      "",
    ].join("\n")
  );

  const tableRows = unwrapRows(
    await db.execute(
      sql.raw(
        "SELECT TABLE_NAME AS tableName FROM information_schema.TABLES " +
          "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' " +
          "ORDER BY TABLE_NAME"
      )
    )
  );
  const tableNames = tableRows.map(row =>
    String(row.tableName ?? row.TABLE_NAME ?? "")
  );
  for (const tableName of tableNames) {
    // Only plain identifiers are dumped; anything else aborts the backup
    // loudly instead of producing a partial/unsafe dump.
    if (!TABLE_NAME_PATTERN.test(tableName)) {
      throw new Error(`Refusing to back up table with unexpected name: ${tableName}`);
    }
  }

  let totalRows = 0;
  for (const tableName of tableNames) {
    const quoted = quoteIdent(tableName);
    const createRows = unwrapRows(
      await db.execute(sql.raw(`SHOW CREATE TABLE ${quoted}`))
    );
    const createStatement = createRows[0]?.["Create Table"];
    if (typeof createStatement !== "string" || !createStatement) {
      throw new Error(`Could not read CREATE TABLE statement for ${tableName}.`);
    }
    await write(
      `-- Table: ${tableName}\nDROP TABLE IF EXISTS ${quoted};\n${createStatement};\n`
    );

    let offset = 0;
    for (;;) {
      const rows = unwrapRows(
        await db.execute(
          sql.raw(
            `SELECT * FROM ${quoted} LIMIT ${SELECT_CHUNK_SIZE} OFFSET ${offset}`
          )
        )
      );
      if (rows.length === 0) break;
      const columns = Object.keys(rows[0]);
      for (let i = 0; i < rows.length; i += INSERT_BATCH_SIZE) {
        const statement = buildInsertStatement(
          tableName,
          columns,
          rows.slice(i, i + INSERT_BATCH_SIZE)
        );
        if (statement) await write(`${statement}\n`);
      }
      totalRows += rows.length;
      offset += rows.length;
      if (rows.length < SELECT_CHUNK_SIZE) break;
    }
    await write("\n");
  }

  await write(
    [
      "SET UNIQUE_CHECKS = 1;",
      "SET FOREIGN_KEY_CHECKS = 1;",
      `-- Backup complete: ${tableNames.length} tables, ${totalRows} rows.`,
      "",
    ].join("\n")
  );

  return { tables: tableNames.length, rows: totalRows };
}
