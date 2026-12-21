import { describe, expect, it } from "vitest";
import {
  BACKUP_AUDIT_MARKER,
  backupFilename,
  buildInsertStatement,
  formatSqlValue,
  generateBackupSql,
  isBackupOverdue,
  quoteIdent,
} from "./backup";

describe("formatSqlValue", () => {
  it("formats null/undefined as NULL", () => {
    expect(formatSqlValue(null)).toBe("NULL");
    expect(formatSqlValue(undefined)).toBe("NULL");
  });

  it("formats numbers, bigint and booleans unquoted", () => {
    expect(formatSqlValue(0)).toBe("0");
    expect(formatSqlValue(-12.5)).toBe("-12.5");
    expect(formatSqlValue(9007199254740993n)).toBe("9007199254740993");
    expect(formatSqlValue(true)).toBe("1");
    expect(formatSqlValue(false)).toBe("0");
  });

  it("throws on non-finite numbers", () => {
    expect(() => formatSqlValue(NaN)).toThrow();
    expect(() => formatSqlValue(Infinity)).toThrow();
  });

  it("quotes and escapes strings", () => {
    expect(formatSqlValue("plain")).toBe("'plain'");
    expect(formatSqlValue("it's")).toBe("'it\\'s'");
    expect(formatSqlValue('say "hi"')).toBe('\'say "hi"\'');
    expect(formatSqlValue("a\\b")).toBe("'a\\\\b'");
    expect(formatSqlValue("line1\nline2\r\nline3")).toBe(
      "'line1\\nline2\\r\\nline3'"
    );
    expect(formatSqlValue("tab\there")).toBe("'tab\\there'");
    expect(formatSqlValue("مستودع حمص")).toBe("'مستودع حمص'");
  });

  it("formats dates in UTC, with fractional seconds only when needed", () => {
    expect(formatSqlValue(new Date(Date.UTC(2026, 11, 14, 9, 5, 3)))).toBe(
      "'2026-12-14 09:05:03'"
    );
    expect(
      formatSqlValue(new Date(Date.UTC(2026, 11, 14, 9, 5, 3, 250)))
    ).toBe("'2026-12-14 09:05:03.250'");
    expect(() => formatSqlValue(new Date(NaN))).toThrow();
  });

  it("formats buffers as hex literals", () => {
    expect(formatSqlValue(Buffer.from([0x00, 0xff, 0x10]))).toBe("X'00ff10'");
    expect(formatSqlValue(Buffer.alloc(0))).toBe("X''");
    expect(formatSqlValue(new Uint8Array([0xab]))).toBe("X'ab'");
  });

  it("formats objects as quoted JSON", () => {
    expect(formatSqlValue({ a: 1 })).toBe('\'{"a":1}\'');
  });
});

describe("quoteIdent", () => {
  it("wraps identifiers in backticks and doubles embedded backticks", () => {
    expect(quoteIdent("memos")).toBe("`memos`");
    expect(quoteIdent("we`ird")).toBe("`we``ird`");
    expect(() => quoteIdent("")).toThrow();
  });
});

describe("buildInsertStatement", () => {
  it("builds a multi-row insert from positional rows", () => {
    expect(
      buildInsertStatement("memos", ["id", "memoNumber"], [
        [1, "A-1"],
        [2, "A-2"],
      ])
    ).toBe(
      "INSERT INTO `memos` (`id`, `memoNumber`) VALUES (1, 'A-1'), (2, 'A-2');"
    );
  });

  it("builds an insert from record rows keyed by column", () => {
    expect(
      buildInsertStatement("memos", ["id", "notes"], [
        { id: 1, notes: null, extra: "ignored" },
      ])
    ).toBe("INSERT INTO `memos` (`id`, `notes`) VALUES (1, NULL);");
  });

  it("returns empty string for no rows and throws on shape mismatch", () => {
    expect(buildInsertStatement("memos", ["id"], [])).toBe("");
    expect(() => buildInsertStatement("memos", ["id", "x"], [[1]])).toThrow();
    expect(() => buildInsertStatement("memos", [], [[1]])).toThrow();
  });
});

describe("backupFilename", () => {
  it("uses zero-padded local date/time", () => {
    expect(backupFilename(new Date(2026, 11, 14, 9, 5, 3))).toBe(
      "ccw-backup-20261214-090503.sql"
    );
    expect(backupFilename(new Date(2027, 0, 2, 23, 59, 58))).toBe(
      "ccw-backup-20270102-235958.sql"
    );
  });
});

describe("isBackupOverdue", () => {
  const now = new Date(Date.UTC(2026, 11, 14, 12, 0, 0));
  const daysAgo = (days: number) =>
    new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  it("is overdue when never backed up", () => {
    expect(isBackupOverdue(null, now)).toBe(true);
    expect(isBackupOverdue(undefined, now)).toBe(true);
    expect(isBackupOverdue(new Date(NaN), now)).toBe(true);
  });

  it("is not overdue within 7 days, boundary inclusive", () => {
    expect(isBackupOverdue(daysAgo(0), now)).toBe(false);
    expect(isBackupOverdue(daysAgo(6.9), now)).toBe(false);
    expect(isBackupOverdue(daysAgo(7), now)).toBe(false);
  });

  it("is overdue just past 7 days", () => {
    expect(isBackupOverdue(new Date(daysAgo(7).getTime() - 1), now)).toBe(true);
    expect(isBackupOverdue(daysAgo(30), now)).toBe(true);
  });
});

describe("generateBackupSql", () => {
  function fakeDb(responses: Map<string, unknown>) {
    const queries: string[] = [];
    return {
      queries,
      execute: async (query: { queryChunks?: unknown[] }) => {
        // sql.raw stores the text in queryChunks; reconstruct for matching.
        const text = JSON.stringify(query);
        queries.push(text);
        for (const [needle, response] of responses) {
          if (text.includes(needle)) return response;
        }
        throw new Error(`Unexpected query: ${text}`);
      },
    };
  }

  it("streams header, structure and batched inserts; handles [rows, fields]", async () => {
    const db = fakeDb(
      new Map<string, unknown>([
        [
          "information_schema",
          [[{ tableName: "memos" }, { tableName: "users" }], []],
        ],
        [
          "SHOW CREATE TABLE `memos`",
          [[{ Table: "memos", "Create Table": "CREATE TABLE `memos` (`id` int)" }], []],
        ],
        [
          "SHOW CREATE TABLE `users`",
          [{ Table: "users", "Create Table": "CREATE TABLE `users` (`id` int)" }],
        ],
        [
          "SELECT * FROM `memos`",
          [[{ id: 1, memoNumber: "A'1" }, { id: 2, memoNumber: "A-2" }], []],
        ],
        ["SELECT * FROM `users`", [[], []]],
      ])
    );
    const chunks: string[] = [];
    const result = await generateBackupSql(
      db as never,
      chunk => {
        chunks.push(chunk);
      },
      new Date(Date.UTC(2026, 11, 14))
    );
    const dump = chunks.join("");
    expect(result).toEqual({ tables: 2, rows: 2 });
    expect(dump).toContain("SET FOREIGN_KEY_CHECKS = 0;");
    expect(dump).toContain("SET FOREIGN_KEY_CHECKS = 1;");
    expect(dump).toContain("DROP TABLE IF EXISTS `memos`;");
    expect(dump).toContain("CREATE TABLE `users` (`id` int);");
    expect(dump).toContain(
      "INSERT INTO `memos` (`id`, `memoNumber`) VALUES (1, 'A\\'1'), (2, 'A-2');"
    );
    expect(dump).not.toContain("INSERT INTO `users`");
    expect(dump).toContain("-- Backup complete: 2 tables, 2 rows.");
  });

  it("refuses table names outside the safe pattern", async () => {
    const db = fakeDb(
      new Map<string, unknown>([
        ["information_schema", [[{ tableName: "bad;DROP" }], []]],
      ])
    );
    await expect(
      generateBackupSql(db as never, () => undefined)
    ).rejects.toThrow(/unexpected name/);
  });

  it("audit marker has no LIKE wildcards", () => {
    expect(BACKUP_AUDIT_MARKER).not.toMatch(/[%_]/);
  });
});
