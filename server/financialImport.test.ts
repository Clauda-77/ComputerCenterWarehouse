import XLSXModule from "xlsx";
import { describe, expect, it } from "vitest";
import { validateFinanceMemoRegisterImport } from "./financeMemoRegister";
import { parseFinancialFile, validateFinancialWorkbook } from "./financialImport";

const XLSX = (XLSXModule as unknown as { default?: typeof XLSXModule }).default ?? XLSXModule;

const header = ["رقم القيد", "التاريخ", "رقم الفاتورة", "رقم أمر الصرف", "رقم مذكرة الاستلام", "القيمة", "المستودع"];
const dataRows = [
  ["101", "01/12/2026", "INV-9", "DSP-3", "MEMO-77", "1,250.50", "مستودع حمص"],
  ["102", "02/12/2026", "INV-10", "DSP-4", "MEMO-78", "٢٥٠٠", "مستودع حمص"],
];

// ---------------------------------------------------------------------------
// Minimal .docx builder (stored-zip with a table in word/document.xml)
// ---------------------------------------------------------------------------

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer: Buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function zipStored(entries: Array<{ name: string; content: string }>) {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const content = Buffer.from(entry.content, "utf8");
    const crc = crc32(content);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 filenames
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(content.length, 18);
    local.writeUInt32LE(content.length, 22);
    local.writeUInt16LE(name.length, 26);
    localParts.push(local, name, content);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(content.length, 20);
    central.writeUInt32LE(content.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, name);
    offset += local.length + name.length + content.length;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...localParts, ...centralParts, end]);
}

const escapeXml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function docxBase64(rows: string[][], titleRow?: string) {
  const cell = (value: string) =>
    `<w:tc><w:p><w:r><w:t xml:space="preserve">${escapeXml(value)}</w:t></w:r></w:p></w:tc>`;
  const table = `<w:tbl>${rows.map(row => `<w:tr>${row.map(cell).join("")}</w:tr>`).join("")}</w:tbl>`;
  const title = titleRow
    ? `<w:p><w:r><w:t xml:space="preserve">${escapeXml(titleRow)}</w:t></w:r></w:p>`
    : "";
  const documentXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:body>${title}${table}</w:body></w:document>`;
  const contentTypes =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `</Types>`;
  const rels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
    `</Relationships>`;
  return zipStored([
    { name: "[Content_Types].xml", content: contentTypes },
    { name: "_rels/.rels", content: rels },
    { name: "word/document.xml", content: documentXml },
  ]).toString("base64");
}

// ---------------------------------------------------------------------------
// Minimal text PDF builder (CID font + ToUnicode map, one Tj per cell)
// ---------------------------------------------------------------------------

interface PdfCell {
  text: string;
  x: number;
  y: number;
}

function pdfBase64(cells: PdfCell[]) {
  const codeOf = new Map<string, number>();
  for (const cell of cells) {
    for (const char of cell.text) {
      if (!codeOf.has(char)) codeOf.set(char, codeOf.size + 1);
    }
  }
  const encode = (value: string) =>
    [...value].map(char => codeOf.get(char)!.toString(16).padStart(4, "0")).join("");
  const content = cells.length
    ? cells
        .map(cell => `BT /F1 10 Tf 1 0 0 1 ${cell.x} ${cell.y} Tm <${encode(cell.text)}> Tj ET`)
        .join("\n")
    : // A filled rectangle only: a scanned-image page with no text layer.
      "0 0 0 rg 40 40 500 700 re f";
  const bfchar = [...codeOf.entries()]
    .map(([char, code]) => `<${code.toString(16).padStart(4, "0")}> <${char.codePointAt(0)!.toString(16).padStart(4, "0")}>`)
    .join("\n");
  const toUnicode =
    `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n` +
    `/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n` +
    `/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n` +
    `1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n` +
    `${codeOf.size} beginbfchar\n${bfchar}\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 850 600] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type0 /BaseFont /FakeArabic /Encoding /Identity-H /DescendantFonts [6 0 R] /ToUnicode 7 0 R >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /CIDFontType2 /BaseFont /FakeArabic " +
      "/CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> " +
      "/FontDescriptor 8 0 R /DW 500 >>",
    `<< /Length ${Buffer.byteLength(toUnicode)} >>\nstream\n${toUnicode}\nendstream`,
    "<< /Type /FontDescriptor /FontName /FakeArabic /Flags 4 /FontBBox [0 -200 1000 900] " +
      "/Ascent 800 /Descent -200 /CapHeight 700 /StemV 80 >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, "latin1").toString("base64");
}

/**
 * Lay rows out right-to-left, as an Arabic table would appear on the page.
 * Real producers (Word/Excel) store Arabic glyphs in visual order, so Arabic
 * strings are reversed before encoding unless logicalOrder is requested.
 */
function pdfTableBase64(rows: string[][], logicalOrder = false) {
  const columnX = rows[0].map((_, index) => 720 - index * 105);
  const cells: PdfCell[] = [];
  rows.forEach((row, rowIndex) => {
    row.forEach((value, columnIndex) => {
      const stored = !logicalOrder && /[؀-ۿ]/.test(value) ? [...value].reverse().join("") : value;
      cells.push({ text: stored, x: columnX[columnIndex], y: 520 - rowIndex * 28 });
    });
  });
  return pdfBase64(cells);
}

// ---------------------------------------------------------------------------

describe("financial import formats", () => {
  it("parses a Word .docx table and validates it", async () => {
    const base64 = docxBase64([header, ...dataRows], "كشف قيود المالية");
    const parsed = await parseFinancialFile(base64, "finance.docx");
    expect(parsed.format).toBe("docx");
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]["رقم القيد"]).toBe("101");
    expect(parsed.rows[0]["المستودع"]).toBe("مستودع حمص");
    // Arabic-Indic digits are normalized for matching.
    expect(parsed.rows[1]["القيمة"]).toBe("2500");

    const validation = await validateFinancialWorkbook(base64, "finance.docx");
    expect(validation.isValid).toBe(true);
    expect(validation.format).toBe("docx");
    expect(validation.totalRows).toBe(2);
    expect(validation.missingColumns).toEqual([]);
    expect(validation.warnings).toEqual([]);
  });

  it("detects .docx content even without a filename", async () => {
    const validation = await validateFinancialWorkbook(docxBase64([header, ...dataRows]));
    expect(validation.isValid).toBe(true);
    expect(validation.format).toBe("docx");
  });

  it("parses a text PDF table laid out right-to-left and validates it", async () => {
    const base64 = pdfTableBase64([header, ...dataRows]);
    const parsed = await parseFinancialFile(base64, "finance.pdf");
    expect(parsed.format).toBe("pdf");
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]["رقم القيد"]).toBe("101");
    expect(parsed.rows[0]["التاريخ"]).toBe("01/12/2026");
    expect(parsed.rows[0]["رقم الفاتورة"]).toBe("INV-9");
    expect(parsed.rows[0]["القيمة"]).toBe("1,250.50");
    expect(parsed.rows[0]["المستودع"]).toBe("مستودع حمص");
    expect(parsed.rows[1]["رقم مذكرة الاستلام"]).toBe("MEMO-78");

    const validation = await validateFinancialWorkbook(base64, "finance.pdf");
    expect(validation.isValid).toBe(true);
    expect(validation.totalRows).toBe(2);
    expect(validation.missingColumns).toEqual([]);
  });

  it("also parses a PDF whose Arabic text is stored in logical order", async () => {
    const parsed = await parseFinancialFile(pdfTableBase64([header, ...dataRows], true), "finance.pdf");
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]["رقم القيد"]).toBe("101");
    expect(parsed.rows[0]["المستودع"]).toBe("مستودع حمص");
  });

  it("rejects a scanned-image PDF with a clear Arabic error", async () => {
    await expect(validateFinancialWorkbook(pdfBase64([]), "scan.pdf"))
      .rejects.toThrow(/ممسوح ضوئياً/);
  });

  it("rejects unreadable Word/PDF files and legacy .doc with Arabic errors", async () => {
    const garbage = Buffer.from("not a real file").toString("base64");
    await expect(validateFinancialWorkbook(garbage, "finance.docx")).rejects.toThrow(/تعذر قراءة ملف Word/);
    await expect(validateFinancialWorkbook(garbage, "finance.pdf")).rejects.toThrow(/تعذر قراءة ملف PDF/);
    await expect(validateFinancialWorkbook(garbage, "finance.doc")).rejects.toThrow(/\.docx/);
  });

  it("reports missing columns for a Word table without the required headers", async () => {
    const validation = await validateFinancialWorkbook(
      docxBase64([["الاسم", "المدينة"], ["أحمد", "حمص"]]),
      "finance.docx",
    );
    expect(validation.isValid).toBe(false);
    expect(validation.missingColumns).toContain("رقم القيد");
    expect(validation.missingColumns).toContain("المستودع");
  });

  it("still parses Excel and CSV through the same pipeline", async () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.aoa_to_sheet([header, ...dataRows]),
      "مالية",
    );
    const xlsxBase64 = XLSX.write(workbook, { type: "base64", bookType: "xlsx" });
    const excelValidation = await validateFinancialWorkbook(xlsxBase64, "finance.xlsx");
    expect(excelValidation.isValid).toBe(true);
    expect(excelValidation.format).toBe("excel");
    expect(excelValidation.totalRows).toBe(2);

    const csv = [header, ...dataRows].map(row => row.map(cell => `"${cell}"`).join(",")).join("\n");
    const csvValidation = await validateFinancialWorkbook(
      Buffer.from(csv, "utf8").toString("base64"),
      "finance.csv",
    );
    expect(csvValidation.isValid).toBe(true);
    expect(csvValidation.format).toBe("csv");
    expect(csvValidation.totalRows).toBe(2);
  });
});

describe("official finance memo-list imports", () => {
  const officialHeader = ["التسلسل", "رقم المذكرة", "تاريخها", "التسلسل", "رقم المذكرة", "تاريخها"];
  const officialRows = [
    ["١", "FIN-2026-10", "01/05/2026", "٢", "FIN-2026-11", "02/05/2026"],
  ];

  it("reads Word tables with two side-by-side sets of serial, memo number, and date", async () => {
    const result = await validateFinanceMemoRegisterImport(
      docxBase64([officialHeader, ...officialRows], "كشف المذكرات المالية"),
      "official-list.docx",
    );

    expect(result.isValid).toBe(true);
    expect(result.totalRows).toBe(1);
    expect(result.validRows).toBe(2);
    expect(result.errors).toEqual([]);
    expect(result.sample.map(row => [row.serialNumber, row.memoNumber, row.memoDate.toISOString().slice(0, 10)])).toEqual([
      ["1", "FIN-2026-10", "2026-05-01"],
      ["2", "FIN-2026-11", "2026-05-02"],
    ]);
  });

  it("reads the same official list from Excel with duplicate column headings", async () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([officialHeader, ...officialRows]), "كشف");
    const result = await validateFinanceMemoRegisterImport(
      XLSX.write(workbook, { type: "base64", bookType: "xlsx" }),
      "official-list.xlsx",
    );

    expect(result.isValid).toBe(true);
    expect(result.validRows).toBe(2);
    expect(result.sample.map(row => row.memoNumber)).toEqual(["FIN-2026-10", "FIN-2026-11"]);
  });

  it("rejects an official-list row with an invalid date instead of silently importing it", async () => {
    const result = await validateFinanceMemoRegisterImport(
      docxBase64([["رقم المذكرة", "تاريخها"], ["FIN-1", "31/02/2026"]]),
      "bad-list.docx",
    );

    expect(result.isValid).toBe(false);
    expect(result.validRows).toBe(0);
    expect(result.errors[0]).toContain("غير صالح");
  });
});
