import { describe, expect, it } from "vitest";
import {
  KNOWN_TABLES,
  commitSqlImport,
  parseSqlImport,
  previewSqlImport,
} from "./sqlImport";

const b64 = (text: string) => Buffer.from(text, "utf8").toString("base64");

describe("parseSqlImport: valid dumps", () => {
  it("parses multi-row INSERT with strings, numbers, NULL, booleans and Arabic text", () => {
    const result = parseSqlImport(`
      INSERT INTO \`materials\` (\`id\`, \`code\`, \`name\`, \`description\`, \`unit\`, \`minimumStock\`, \`isActive\`) VALUES
      (1, 'M-001', 'قلم حبر أزرق', NULL, 'عدد', 10.500, 1),
      (2, 'M-002', 'دفتر ملاحظات', 'وصف; مع فاصلة منقوطة', 'عدد', -3, TRUE),
      (3, 'M-003', 'مسطرة', 'سطر\\nجديد', 'عدد', 0, FALSE);
    `);
    expect(result.errors).toEqual([]);
    expect(result.totalRows).toBe(3);
    expect(result.statements).toHaveLength(1);
    expect(result.statements[0].table).toBe("materials");
    expect(result.statements[0].rows[0]).toEqual({
      id: 1,
      code: "M-001",
      name: "قلم حبر أزرق",
      description: null,
      unit: "عدد",
      // Decimals keep literal string form for DECIMAL precision.
      minimumStock: "10.500",
      isActive: 1,
    });
    expect(result.statements[0].rows[1].minimumStock).toBe(-3);
    expect(result.statements[0].rows[1].isActive).toBe(true);
    expect(result.statements[0].rows[2].description).toBe("سطر\nجديد");
    expect(result.tables).toEqual([
      expect.objectContaining({ table: "materials", rowCount: 3 }),
    ]);
    expect(result.tables[0].sample).toHaveLength(3);
  });

  it("accepts INSERT IGNORE, unquoted identifiers and db-qualified table names", () => {
    const result = parseSqlImport(
      "INSERT IGNORE INTO `ccw`.`warehouses` (id, code, name) VALUES (1, 'WH1', 'المستودع الرئيسي');",
    );
    expect(result.errors).toEqual([]);
    expect(result.statements[0].table).toBe("warehouses");
    expect(result.statements[0].rows[0].name).toBe("المستودع الرئيسي");
  });

  it("canonicalises table/column case, including lowercase userwarehouses", () => {
    expect(KNOWN_TABLES).toHaveProperty("userwarehouses");
    const result = parseSqlImport(
      "INSERT INTO `UserWarehouses` (`ID`, `USERID`, `WarehouseId`) VALUES (1, 7, 2);",
    );
    expect(result.errors).toEqual([]);
    expect(result.statements[0].table).toBe("userwarehouses");
    expect(result.statements[0].columns).toEqual(["id", "userId", "warehouseId"]);
  });

  it("skips mysqldump/phpMyAdmin preamble: comments, conditional comments, SET/USE/LOCK/transaction", () => {
    const result = parseSqlImport(`
      -- MySQL dump 10.13
      # phpMyAdmin SQL Dump
      /*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
      /*!40101 SET NAMES utf8mb4 */;
      SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
      START TRANSACTION;
      SET time_zone = "+00:00";
      USE \`ccw\`;
      LOCK TABLES \`parties\` WRITE;
      /*!40000 ALTER TABLE \`parties\` DISABLE KEYS */;
      INSERT INTO \`parties\` (\`id\`, \`name\`, \`type\`) VALUES (1, 'شركة النور', 'supplier');
      /*!40000 ALTER TABLE \`parties\` ENABLE KEYS */;
      UNLOCK TABLES;
      COMMIT;
      /* block comment with ; semicolon and 'quote' */
      INSERT INTO \`parties\` (\`id\`, \`name\`, \`type\`) VALUES (2, 'مؤسسة الشام', 'both');
    `);
    expect(result.errors).toEqual([]);
    expect(result.totalRows).toBe(2);
    expect(result.tables).toEqual([
      expect.objectContaining({ table: "parties", rowCount: 2 }),
    ]);
  });

  it("handles string escapes: doubled quotes, backslash-quote, Arabic with punctuation", () => {
    const result = parseSqlImport(
      "INSERT INTO `colleges` (`id`, `name`, `notes`) VALUES " +
        "(1, 'كلية ''العلوم''', 'it\\'s fine; DROP TABLE x; -- not a comment'), " +
        '(2, "كلية الآداب", "قال \\"مرحبًا\\"");',
    );
    expect(result.errors).toEqual([]);
    expect(result.statements[0].rows[0].name).toBe("كلية 'العلوم'");
    expect(result.statements[0].rows[0].notes).toBe("it's fine; DROP TABLE x; -- not a comment");
    expect(result.statements[0].rows[1].notes).toBe('قال "مرحبًا"');
  });

  it("accepts charset-introducer strings and date/time string literals", () => {
    const result = parseSqlImport(
      "INSERT INTO `memos` (`id`, `type`, `memoNumber`, `warehouseId`, `memoDate`, `createdBy`, `notes`) VALUES " +
        "(1, 'inbound', 'M-1', 1, '2026-12-14 10:30:00', 1, _utf8mb4'ملاحظة عربية');",
    );
    expect(result.errors).toEqual([]);
    expect(result.statements[0].rows[0].notes).toBe("ملاحظة عربية");
    expect(result.statements[0].rows[0].memoDate).toBe("2026-12-14 10:30:00");
  });
});

describe("parseSqlImport: rejected statements", () => {
  it.each([
    ["DROP TABLE `materials`;", "DROP"],
    ["DELETE FROM `materials` WHERE id = 1;", "DELETE"],
    ["UPDATE `materials` SET name = 'x';", "UPDATE"],
    ["ALTER TABLE `materials` ADD COLUMN x INT;", "ALTER"],
    ["CREATE TABLE evil (id INT);", "CREATE"],
    ["TRUNCATE TABLE `materials`;", "TRUNCATE"],
    ["REPLACE INTO `materials` (`id`) VALUES (1);", "REPLACE"],
    ["GRANT ALL ON *.* TO 'x'@'%';", "GRANT"],
    ["SELECT * FROM `users`;", "SELECT"],
  ])("rejects %s with an Arabic message", (sqlText, keyword) => {
    const result = parseSqlImport(sqlText);
    expect(result.statements).toEqual([]);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain(keyword);
    expect(result.errors[0]).toContain("غير مسموحة");
    expect(result.errors[0]).toContain("INSERT INTO");
  });

  it("rejects a malicious statement mixed into an otherwise valid dump", () => {
    const result = parseSqlImport(`
      INSERT INTO \`materials\` (\`id\`, \`code\`, \`name\`, \`unit\`) VALUES (1, 'A', 'مادة', 'عدد');
      DROP TABLE \`users\`;
      INSERT INTO \`materials\` (\`id\`, \`code\`, \`name\`, \`unit\`) VALUES (2, 'B', 'مادة ٢', 'عدد');
    `);
    expect(result.totalRows).toBe(2);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain("DROP");
  });

  it("rejects ON DUPLICATE KEY UPDATE (would modify historical rows)", () => {
    const result = parseSqlImport(
      "INSERT INTO `materials` (`id`, `code`, `name`, `unit`) VALUES (1, 'A', 'مادة', 'عدد') ON DUPLICATE KEY UPDATE name = 'جديد';",
    );
    expect(result.statements).toEqual([]);
    expect(result.errors[0]).toContain("ON DUPLICATE KEY UPDATE");
  });

  it("rejects INSERT without a column list and INSERT ... SELECT", () => {
    const noColumns = parseSqlImport("INSERT INTO `materials` VALUES (1, 'A', 'مادة', 'عدد');");
    expect(noColumns.errors[0]).toContain("بلا قائمة أعمدة");
    const select = parseSqlImport(
      "INSERT INTO `materials` (`id`, `code`, `name`, `unit`) SELECT id, code, name, unit FROM `materials`;",
    );
    expect(select.statements).toEqual([]);
    expect(select.errors).toHaveLength(1);
  });
});

describe("parseSqlImport: unknown identifiers and bad values", () => {
  it("rejects unknown tables and columns with Arabic messages naming them", () => {
    const badTable = parseSqlImport("INSERT INTO `secrets` (`id`) VALUES (1);");
    expect(badTable.errors[0]).toContain("جدول غير معروف");
    expect(badTable.errors[0]).toContain("secrets");

    const badColumn = parseSqlImport(
      "INSERT INTO `materials` (`id`, `password`) VALUES (1, 'x');",
    );
    expect(badColumn.errors[0]).toContain("عمود غير معروف");
    expect(badColumn.errors[0]).toContain("password");
  });

  it.each([
    ["NOW()", "دالة"],
    ["CURRENT_TIMESTAMP", "غير مسموحة"],
    ["(SELECT MAX(id) FROM `materials`)", "استعلام فرعي"],
    ["1 + 2", "التعبيرات"],
    ["DEFAULT", "غير مسموحة"],
    ["0xDEADBEEF", "ست عشرية"],
    ["x'DEAD'", "ثنائية"],
    ["@variable", "غير مسموحة"],
  ])("rejects non-literal value %s", (value, fragment) => {
    const result = parseSqlImport(
      `INSERT INTO \`materials\` (\`id\`, \`code\`, \`name\`, \`unit\`) VALUES (${value}, 'A', 'مادة', 'عدد');`,
    );
    expect(result.statements).toEqual([]);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain(fragment);
  });

  it("rejects row/column count mismatch and duplicate columns", () => {
    const mismatch = parseSqlImport(
      "INSERT INTO `materials` (`id`, `code`, `name`) VALUES (1, 'A');",
    );
    expect(mismatch.errors[0]).toContain("قيمة");
    const duplicate = parseSqlImport(
      "INSERT INTO `materials` (`id`, `id`) VALUES (1, 2);",
    );
    expect(duplicate.errors[0]).toContain("مكرر");
  });

  it("reports an empty / structure-only file as having no INSERT rows", () => {
    expect(parseSqlImport("").errors[0]).toContain("لا توجد أي صفوف INSERT");
    expect(parseSqlImport("-- just a comment\nSET NAMES utf8mb4;").errors[0])
      .toContain("لا توجد أي صفوف INSERT");
  });
});

describe("previewSqlImport", () => {
  it("returns counts and a capped, truncated sample per table", () => {
    const longName = "م".repeat(200);
    const rows = Array.from({ length: 7 }, (_, i) => `(${i + 1}, 'C${i}', '${longName}', 'عدد')`).join(", ");
    const preview = previewSqlImport(b64(
      `INSERT INTO \`materials\` (\`id\`, \`code\`, \`name\`, \`unit\`) VALUES ${rows};\n` +
      "INSERT INTO `warehouses` (`id`, `code`, `name`) VALUES (1, 'W1', 'رئيسي'), (2, 'W2', 'فرعي');",
    ));
    expect(preview.isValid).toBe(true);
    expect(preview.errors).toEqual([]);
    expect(preview.totalRows).toBe(9);
    const materials = preview.tables.find(t => t.table === "materials");
    expect(materials?.rowCount).toBe(7);
    expect(materials?.sample).toHaveLength(5);
    expect(String(materials?.sample[0].name)).toHaveLength(121); // 120 chars + …
    expect(String(materials?.sample[0].name).endsWith("…")).toBe(true);
    expect(preview.tables.find(t => t.table === "warehouses")?.rowCount).toBe(2);
  });

  it("marks malicious files invalid without throwing", () => {
    const preview = previewSqlImport(b64("DROP TABLE `users`;"));
    expect(preview.isValid).toBe(false);
    expect(preview.totalRows).toBe(0);
    expect(preview.errors[0]).toContain("DROP");
  });
});

describe("commitSqlImport validation (no DB needed)", () => {
  it("throws an Arabic error before touching the DB when the file is invalid", async () => {
    await expect(
      commitSqlImport({ base64: b64("DELETE FROM `memos`;"), filename: "evil.sql", createdBy: 1 }),
    ).rejects.toThrow(/لا يمكن اعتماد ملف SQL/);
    await expect(
      commitSqlImport({ base64: b64("DELETE FROM `memos`;"), filename: "evil.sql", createdBy: 1 }),
    ).rejects.toThrow(/DELETE/);
  });
});
