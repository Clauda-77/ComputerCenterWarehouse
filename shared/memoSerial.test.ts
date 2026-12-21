 import { describe, expect, it } from "vitest";
import {
  MEMO_PRINT_ROWS_PER_PAGE,
  MEMOS_PER_FOLDER,
  memoPageCount,
  memoSerialRangeFits,
  memoSerialRangesOverlap,
  nextMemoPageSerial,
  nextAvailableMemoSerial,
  nextMemoPageSerialForMemoType,
} from "./memoSerial";

describe("تسلسل صفحات المذكرات داخل المجلد", () => {
  it("يبدأ بالرقم 1 عندما يكون المجلد فارغًا", () => {
    expect(nextMemoPageSerial([])).toBe(1);
  });

  it("يحجز رقمًا لكل صفحة ويبدأ التالي بعد آخر صفحة", () => {
    expect(memoPageCount(1)).toBe(1);
    expect(memoPageCount(MEMO_PRINT_ROWS_PER_PAGE)).toBe(1);
    expect(memoPageCount(MEMO_PRINT_ROWS_PER_PAGE + 1)).toBe(2);
    expect(
      nextMemoPageSerial([{ memoNumber: "1", itemCount: 12 }])
    ).toBe(3);
    expect(
      nextMemoPageSerial([
        { memoNumber: "1", itemCount: 12 },
        { memoNumber: "3", itemCount: 1 },
      ])
    ).toBe(4);
    expect(
      nextMemoPageSerial([{ memoNumber: "25", itemCount: 12 }])
    ).toBe(27);
    expect(
      nextMemoPageSerial([{ memoNumber: "7", itemCount: 11 }])
    ).toBe(8);
    expect(
      nextMemoPageSerial([
        { memoNumber: "25", itemCount: 12 },
        { memoNumber: "27", itemCount: 23 },
      ])
    ).toBe(30);
  });

  it("يرفض الحجز إذا تجاوزت صفحات المذكرة الرقم 50", () => {
    expect(MEMOS_PER_FOLDER).toBe(50);
    expect(memoSerialRangeFits(49, 2)).toBe(true);
    expect(memoSerialRangeFits(50, 2)).toBe(false);
    expect(
      nextMemoPageSerial([{ memoNumber: 50, itemCount: 1 }])
    ).toBeNull();
  });

  it("يكشف تداخل نطاق أرقام الصفحات عند تعديل مذكرة", () => {
    expect(memoSerialRangesOverlap(1, 2, 3, 1)).toBe(false);
    expect(memoSerialRangesOverlap(1, 3, 3, 1)).toBe(true);
  });

  it("يتجاهل أرقام المذكرات القديمة غير الرقمية أو خارج المجال", () => {
    expect(
      nextMemoPageSerial([{ memoNumber: "legacy-44", itemCount: 11 }])
    ).toBe(1);
  });
});

describe("تسلسل الرقم داخل المجلد حسب نوع المذكرة", () => {
  // مجلد 1: مذكرات استلام حتى الرقم 13، وتسليم حتى الرقم 2 فقط.
  const folderOne = [
    { memoNumber: "13", itemCount: 1, type: "inbound" as const, notes: "__memo_classification:purchase__" },
    { memoNumber: "2", itemCount: 1, type: "outbound" as const, notes: "__memo_classification:adjustment__" },
  ];

  it("يزيد ضمن النوع نفسه من آخر رقم لهذا النوع فقط", () => {
    expect(
      nextMemoPageSerialForMemoType(folderOne, "inbound", "purchase")
    ).toBe(14);
  });

  it("تغيير نوع المذكرة في المجلد نفسه لا يقترح الرقم التالي للنوع الآخر", () => {
    // ليس 15: تسلسل التسليم مستقل ويبدأ من آخر رقم تسليم + 1.
    expect(
      nextMemoPageSerialForMemoType(folderOne, "outbound", "adjustment")
    ).toBe(3);
    expect(
      nextMemoPageSerialForMemoType(folderOne, "outbound", "transfer")
    ).toBe(1);
  });

  it("يفصل بين تصنيفين بنفس الاتجاه داخل المجلد نفسه", () => {
    const rows = [
      ...folderOne,
      { memoNumber: "5", itemCount: 12, type: "inbound" as const, notes: "__memo_classification:return__" },
    ];
    // إدخال (return) صفحاته 5-6، فالتالي 7، دون التأثر بالاستلام حتى 13.
    expect(nextMemoPageSerialForMemoType(rows, "inbound", "return")).toBe(7);
    expect(nextMemoPageSerialForMemoType(rows, "inbound", "purchase")).toBe(14);
  });

  it("يصنّف المذكرات القديمة بلا علامة تصنيف حسب الاتجاه والملاحظات", () => {
    const legacy = [
      { memoNumber: "4", itemCount: 1, type: "inbound" as const, notes: null },
      { memoNumber: "9", itemCount: 1, type: "outbound" as const, notes: "تحويل داخلي" },
    ];
    expect(nextMemoPageSerialForMemoType(legacy, "inbound", "purchase")).toBe(5);
    expect(nextMemoPageSerialForMemoType(legacy, "outbound", "transfer")).toBe(10);
    expect(nextMemoPageSerialForMemoType(legacy, "outbound", "adjustment")).toBe(1);
  });
});

describe("nextAvailableMemoSerial — تخطي الأرقام المحجوزة باتجاه المذكرة", () => {
  const purchaseAtOne = [
    { memoNumber: "1", itemCount: 1, type: "inbound" as const, notes: "__memo_classification:purchase__" },
  ];
  it("مذكرة إدخال في مجلد فيه استلام برقم 1 لا تقترح 1 بل 2", () => {
    expect(nextMemoPageSerialForMemoType(purchaseAtOne, "inbound", "return")).toBe(1);
    expect(nextAvailableMemoSerial(purchaseAtOne, "inbound", "return")).toBe(2);
  });
  it("يحافظ على تسلسل النوع نفسه عندما لا يوجد تعارض", () => {
    expect(nextAvailableMemoSerial(purchaseAtOne, "inbound", "purchase")).toBe(2);
    expect(nextAvailableMemoSerial([], "inbound", "return")).toBe(1);
  });
  it("يتخطى نطاقات صفحات مذكرات الاتجاه نفسه", () => {
    const rows = [
      { memoNumber: "1", itemCount: 23, type: "inbound" as const, notes: "__memo_classification:purchase__" },
    ];
    // purchase occupies pages 1..3, so return starts at 4.
    expect(nextAvailableMemoSerial(rows, "inbound", "return")).toBe(4);
    // A 2-page return memo starting after a 1-page purchase at 1..1 -> 2.
    expect(nextAvailableMemoSerial(purchaseAtOne, "inbound", "return", 2)).toBe(2);
  });
  it("لا يتأثر بمذكرات الاتجاه المعاكس", () => {
    const rows = [
      { memoNumber: "1", itemCount: 1, type: "outbound" as const, notes: "__memo_classification:adjustment__" },
    ];
    expect(nextAvailableMemoSerial(rows, "inbound", "return")).toBe(1);
  });
});
