import { describe, expect, it } from "vitest";
import { buildMemoPrintHtml, type PrintableMemo } from "./memoPrint";

type MemoItem = PrintableMemo["items"][number];
type GridSize = 6 | 8;

const item = (overrides: Partial<MemoItem> = {}): MemoItem => ({
  code: "MAT-1",
  name: "مادة اختبار",
  unit: "عدد",
  quantity: 1,
  unitPrice: 50,
  ...overrides,
});

const renderMemo = (
  items: MemoItem[],
  classification: "purchase" | "transfer" = "purchase"
) =>
  buildMemoPrintHtml({
    type: classification === "purchase" ? "inbound" : "outbound",
    classification,
    memoNumber: "25",
    memoDate: "2026-07-29",
    warehouseName: "المستودع المركزي",
    items,
  });

// Accept both Arabic digit sets without relying on the machine's ICU locale.
const normalizeNumber = (value: string) =>
  value
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".")
    .trim();

const tableRows = (html: string) =>
  Array.from(html.matchAll(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/g), body =>
    Array.from(body[1].matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g), row => row[0])
  );

const isTotalRow = (row: string) => /\bmemo-total-row\b/.test(row);

const gridSpans = (row: string, size: GridSize) => {
  const cell = row.match(
    new RegExp(
      `<td\\b[^>]*class="[^"]*\\bprice-grid-${size}\\b[^"]*"[^>]*>([\\s\\S]*?)<\\/td>`
    )
  );
  expect(cell, `وجود شبكة من ${size} خانات في الصف`).not.toBeNull();
  const spans = Array.from(
    cell![1].matchAll(/<span\b([^>]*)>([\s\S]*?)<\/span>/g),
    span => ({ attributes: span[1], text: normalizeNumber(span[2]) })
  );
  expect(spans.length).toBeGreaterThan(0);
  return spans;
};

const expectGrid = (row: string, size: GridSize, expected: string[]) => {
  const spans = gridSpans(row, size);
  expect(spans.map(span => span.text)).toEqual(expected);
  return spans;
};

const expectBlankPriceTotal = (row: string) => {
  expect(isTotalRow(row)).toBe(true);
  expectGrid(row, 6, ["", "", "", "", "", ""]);
};

const expectOverflow = (row: string, size: GridSize, integer: string) => {
  const spans = expectGrid(row, size, ["", "", integer]);
  const style = spans[2].attributes.match(/\bstyle="([^"]*)"/)?.[1] ?? "";
  expect(style).toMatch(/(?:^|;)\s*direction\s*:\s*ltr\s*(?:;|$)/);
  expect(style).toMatch(
    new RegExp(`(?:^|;)\\s*grid-column\\s*:\\s*span\\s+${size - 2}\\s*(?:;|$)`)
  );
};

describe("خانات السعر والقيمة في مذكرة الاستلام", () => {
  it.each([
    [2, "بندان لا غير"],
    [3, "ثلاثة بنود لا غير"],
    [4, "أربعة بنود لا غير"],
    [5, "خمسة بنود لا غير"],
  ])("يكتب عدد البنود %i بالحروف الصحيحة", (count, words) => {
    const html = renderMemo(
      Array.from({ length: count }, (_, index) => item({ code: `MAT-${index + 1}`, unitPrice: 50 }))
    );
    expect(html).toContain(`فقط كمية وقدرها ${words} وقيمتها مبلغ ${count * 50 === 100 ? "مائة" : count * 50 === 150 ? "مائة وخمسون" : count * 50 === 200 ? "مئتان" : "مئتان وخمسون"} ليرة سورية جديدة`);
  });

  it("يوسع جدول الاستلام وعمودي السعر والقيمة مع توحيد عرض الخانات الصغيرة", () => {
    const html = renderMemo([item()]);
    expect(html).toContain('class="official-table purchase-table"');
    const colgroup = html.match(/<colgroup>([\s\S]*?)<\/colgroup>/)?.[1] ?? "";
    const widths = Array.from(colgroup.matchAll(/width:(\d+)%/g), match => Number(match[1]));
    expect(widths).toEqual([7, 6, 27, 6, 8, 12, 16, 8, 10]);
    expect(widths.reduce((sum, width) => sum + width, 0)).toBe(100);
    expect(widths[0]).toBeGreaterThan(6);
    expect(widths[5]).toBeGreaterThan(9);
    expect(widths[6]).toBeGreaterThan(9);
    expect(widths[5] / 6).toBe(widths[6] / 8);
    expect(html).toContain('.purchase-table{width:calc(100% + 16mm);margin-inline:-8mm;position:relative;left:-6mm}');
    expect(html).toContain('@media print{.purchase-table{width:calc(100% + 4mm);margin-inline:-2mm;left:0}}');
  });

  it.each([
    { type: "inbound" as const, classification: "return" as const },
    { type: "outbound" as const, classification: "adjustment" as const },
    { type: "outbound" as const, classification: "transfer" as const },
  ])("لا يطبق توسيع جدول الاستلام على مذكرة $classification", ({ type, classification }) => {
    const html = buildMemoPrintHtml({
      type,
      classification,
      memoNumber: "1",
      memoDate: "2026-12-21",
      warehouseName: "المستودع المركزي",
      items: [item()],
    });
    expect(html).not.toContain("purchase-table");
  });

  it("يطابق المثال ٥٠ × ١ و١٠٠ × ٢ بمجموع ٢٥٠ وخانتين فارغتين يمين كل عدد", () => {
    const html = renderMemo([
      item({ quantity: 1, unitPrice: 50 }),
      item({ code: "MAT-2", quantity: 2, unitPrice: 100 }),
    ]);
    const pages = tableRows(html);
    expect(pages).toHaveLength(1);
    const rows = pages[0];
    expect(rows).toHaveLength(12);

    // Grid direction puts the first DOM span at the far right.
    expect(html).toMatch(/\.price-grid-cell\s*>\s*div\s*\{[^}]*direction\s*:\s*rtl/);
    expectGrid(rows[0], 6, ["", "", "0", "5", "", ""]);
    expectGrid(rows[0], 8, ["", "", "0", "5", "", "", "", ""]);
    expectGrid(rows[1], 6, ["", "", "0", "0", "1", ""]);
    expectGrid(rows[1], 8, ["", "", "0", "0", "2", "", "", ""]);
    expectBlankPriceTotal(rows[11]);
    expectGrid(rows[11], 8, ["", "", "0", "5", "2", "", "", ""]);
  });

  it("يمدّد تقسيمات السعر والقيمة حتى نهاية صفوف الجدول الفارغة", () => {
    const rows = tableRows(renderMemo([item()]))[0];
    expect(rows).toHaveLength(12);
    for (const row of rows.slice(1, 11)) {
      expectGrid(row, 6, ["", "", "", "", "", ""]);
      expectGrid(row, 8, ["", "", "", "", "", "", "", ""]);
    }
  });

  it.each([
    { label: "القيمة الخالية", unitPrice: null },
    { label: "النص الفارغ", unitPrice: "" },
    { label: "القيمة غير المعرفة", unitPrice: undefined },
  ])("يترك السعر والقيمة والمجموع فارغة عند $label", ({ unitPrice }) => {
    const rows = tableRows(renderMemo([item({ unitPrice })]))[0];
    expectGrid(rows[0], 6, ["", "", "", "", "", ""]);
    expectGrid(rows[0], 8, ["", "", "", "", "", "", "", ""]);
    expectBlankPriceTotal(rows[11]);
    expectGrid(rows[11], 8, ["", "", "", "", "", "", "", ""]);
  });

  it("يبقي حقل السعر المحذوف فعلياً فارغاً دون تحويله إلى صفر", () => {
    const withoutPrice = item();
    delete withoutPrice.unitPrice;
    const rows = tableRows(renderMemo([withoutPrice]))[0];
    expectGrid(rows[0], 6, ["", "", "", "", "", ""]);
    expectGrid(rows[0], 8, ["", "", "", "", "", "", "", ""]);
    expectBlankPriceTotal(rows[11]);
  });

  it.each([
    { label: "الصفر العددي", unitPrice: 0 },
    { label: "الصفر النصي", unitPrice: "0" },
  ])("يضع $label في خانة الآحاد الثالثة ويسمح ببقاء قيمة السطر الصفرية فارغة", ({ unitPrice }) => {
    const rows = tableRows(renderMemo([item({ unitPrice })]))[0];
    expectGrid(rows[0], 6, ["", "", "0", "", "", ""]);
    const value = gridSpans(rows[0], 8).map(span => span.text);
    expect(value).toHaveLength(8);
    expect(value.slice(0, 2)).toEqual(["", ""]);
    expect(value.slice(3)).toEqual(["", "", "", "", ""]);
    expect(["", "0"]).toContain(value[2]);
    expectBlankPriceTotal(rows[11]);
  });

  it("يبقي قيمة السطر فارغة عند غياب الكمية مع إبقاء السعر المدخل", () => {
    const rows = tableRows(renderMemo([item({ quantity: "", unitPrice: 50 })]))[0];
    expectGrid(rows[0], 6, ["", "", "0", "5", "", ""]);
    expectGrid(rows[0], 8, ["", "", "", "", "", "", "", ""]);
    expectBlankPriceTotal(rows[11]);
  });

  it("يبقي خلايا البيانات في صفوف الحشو فارغة ويمدّد شبكتي السعر والقيمة", () => {
    const pages = tableRows(renderMemo([]));
    expect(pages).toHaveLength(1);
    expect(pages[0]).toHaveLength(12);
    for (const row of pages[0].slice(0, 11)) {
      const cells = Array.from(row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g));
      expect(cells).toHaveLength(9);
      expect(cells.slice(0, 5).every(cell => cell[1].trim() === "")).toBe(true);
      expectGrid(row, 6, ["", "", "", "", "", ""]);
      expectGrid(row, 8, ["", "", "", "", "", "", "", ""]);
    }
    expectBlankPriceTotal(pages[0][11]);
    expectGrid(pages[0][11], 8, ["", "", "", "", "", "", "", ""]);
  });

  it.each([
    { label: "العددي", unitPrice: 50.75 },
    { label: "النصي", unitPrice: "50.75" },
  ])("يعرض الجزء الصحيح ٥٠ للسعر الكسري $label ويحسب كمية ٢ بدقة قبل عرض القيمة ١٠١", ({ unitPrice }) => {
    const rows = tableRows(renderMemo([item({ quantity: 2, unitPrice })]))[0];
    expectGrid(rows[0], 6, ["", "", "0", "5", "", ""]);
    expectGrid(rows[0], 8, ["", "", "1", "0", "1", "", "", ""]);
    expectBlankPriceTotal(rows[11]);
    expectGrid(rows[11], 8, ["", "", "1", "0", "1", "", "", ""]);
  });

  it("يجمع القيم الكسرية الأصلية لا الأعداد الصحيحة المعروضة في السطور", () => {
    const rows = tableRows(
      renderMemo([item({ unitPrice: 50.75 }), item({ code: "MAT-2", unitPrice: 50.75 })])
    )[0];
    expectGrid(rows[0], 8, ["", "", "0", "5", "", "", "", ""]);
    expectGrid(rows[1], 8, ["", "", "0", "5", "", "", "", ""]);
    expectBlankPriceTotal(rows[11]);
    expectGrid(rows[11], 8, ["", "", "1", "0", "1", "", "", ""]);
  });

  it("يوزع السعر ١٢٣٤ على الخانات الأربع المتاحة بعكس ترتيب الأرقام دون دمجها", () => {
    const rows = tableRows(renderMemo([item({ unitPrice: 1234 })]))[0];
    expectGrid(rows[0], 6, ["", "", "4", "3", "2", "1"]);
    expectGrid(rows[0], 8, ["", "", "4", "3", "2", "1", "", ""]);
  });

  it.each([
    { label: "أول عدد يتجاوز أربع خانات", unitPrice: 10000, integer: "10000" },
    { label: "السعر ١٠٠٠٠٠", unitPrice: 100000, integer: "100000" },
    { label: "السعر الكبير النصي", unitPrice: "123456789", integer: "123456789" },
  ])("يحفظ $label كاملاً في خانة ممتدة بعد خانتين فارغتين دون اقتطاع", ({ unitPrice, integer }) => {
    const rows = tableRows(renderMemo([item({ unitPrice })]))[0];
    expectOverflow(rows[0], 6, integer);
    if (integer === "100000") {
      // The same number still fits the value grid's six integer cells.
      expectGrid(rows[0], 8, ["", "", "0", "0", "0", "0", "0", "1"]);
    }
  });

  it("يحفظ قيمة السطر الكبيرة كاملة باتجاه يسار إلى يمين مع بقاء السعر داخل خاناته", () => {
    const rows = tableRows(renderMemo([item({ unitPrice: 1234, quantity: 10000 })]))[0];
    expectGrid(rows[0], 6, ["", "", "4", "3", "2", "1"]);
    expectOverflow(rows[0], 8, "12340000");
    expectBlankPriceTotal(rows[11]);
    expectOverflow(rows[11], 8, "12340000");
  });

  it("يدمج خانات مجموع القيمة عند تجاوزها السعة حتى لو كانت قيم السطور تتسع", () => {
    const rows = tableRows(
      renderMemo([
        item({ unitPrice: 9999, quantity: 100 }),
        item({ code: "MAT-2", unitPrice: 9999, quantity: 100 }),
      ])
    )[0];
    expectGrid(rows[0], 8, ["", "", "0", "0", "9", "9", "9", "9"]);
    expectGrid(rows[1], 8, ["", "", "0", "0", "9", "9", "9", "9"]);
    expectBlankPriceTotal(rows[11]);
    expectOverflow(rows[11], 8, "1999800");
  });

  it("يحسب مجموع كل صفحة مستقلاً ٢٢ ثم ٢ لاثنتي عشرة مادة دون جمع الأسعار في صف المجموع", () => {
    const items = Array.from({ length: 12 }, (_, index) =>
      item({ code: `MAT-${index + 1}`, name: `مادة ${index + 1}`, unitPrice: 2, quantity: 1 })
    );
    const pages = tableRows(renderMemo(items));
    expect(pages).toHaveLength(2);
    for (const rows of pages) {
      expect(rows).toHaveLength(12);
      expect(rows.filter(isTotalRow)).toHaveLength(1);
      expectBlankPriceTotal(rows[11]);
    }
    expect(pages[0].filter(row => /<td>\d+<\/td>/.test(row) && !isTotalRow(row))).toHaveLength(11);
    expect(pages[1].filter(row => /<td>\d+<\/td>/.test(row) && !isTotalRow(row))).toHaveLength(1);
    expectGrid(pages[0][11], 8, ["", "", "2", "2", "", "", "", ""]);
    expectGrid(pages[1][11], 8, ["", "", "2", "", "", "", "", ""]);
  });
});

describe("عدم تغيير شبكات محضر التركيب والتنسيق", () => {
  it("يبقي آحاد السعر ٥٠ في الخانة الأولى ثم ٥ في الثانية ويحافظ على مجموع السعر والقيمة", () => {
    const html = renderMemo(
      [item({ unitPrice: 50, quantity: 1 }), item({ code: "MAT-2", unitPrice: 100, quantity: 2 })],
      "transfer"
    );
    expect(html).toContain('class="official-table transfer-table"');
    const pages = tableRows(html);
    expect(pages).toHaveLength(1);
    const rows = pages[0];
    expect(rows).toHaveLength(12);
    expect(Array.from(rows[0].matchAll(/<td\b/g))).toHaveLength(15);
    expectGrid(rows[0], 6, ["0", "5", "", "", "", ""]);
    expectGrid(rows[0], 8, ["0", "5", "", "", "", "", "", ""]);
    expectGrid(rows[1], 6, ["0", "0", "1", "", "", ""]);
    expectGrid(rows[1], 8, ["0", "0", "2", "", "", "", "", ""]);
    expect(isTotalRow(rows[11])).toBe(true);
    expect(rows[11]).toContain('<td colspan="7">المجموع</td>');
    expect(rows[11]).toContain('<td colspan="6"></td>');
    expectGrid(rows[11], 6, ["0", "5", "1", "", "", ""]);
    expectGrid(rows[11], 8, ["0", "5", "2", "", "", "", "", ""]);
  });

  it("يحافظ على عرض الكسور في محضر التركيب ولا يطبق عليه حجز خانتي الاستلام", () => {
    const rows = tableRows(renderMemo([item({ unitPrice: 50.75 })], "transfer"))[0];
    expectGrid(rows[0], 6, ["5", "7", ".", "0", "5", ""]);
    expectGrid(rows[0], 8, ["5", "7", ".", "0", "5", "", "", ""]);
    expectGrid(rows[11], 6, ["5", "7", ".", "0", "5", ""]);
    expectGrid(rows[11], 8, ["5", "7", ".", "0", "5", "", "", ""]);
  });
});
