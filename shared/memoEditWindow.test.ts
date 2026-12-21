import { describe, expect, it } from "vitest";
import { canEditMemo, memoEditDeadline } from "./memoEditWindow";

// أمين السر = warehouse_keeper (لا دور secretary في المخطط).
const SECRETARY = "warehouse_keeper";

describe("مهلة تعديل المذكرة لأمين السر (شهر تقويمي واحد)", () => {
  it("يسمح بالتعديل داخل الشهر", () => {
    const createdAt = new Date("2026-01-15T10:30:00.000Z");
    expect(canEditMemo(SECRETARY, createdAt, new Date("2026-01-15T10:30:00.000Z"))).toBe(true);
    expect(canEditMemo(SECRETARY, createdAt, new Date("2026-02-14T23:59:59.000Z"))).toBe(true);
  });

  it("يسمح بالتعديل عند الموعد النهائي تمامًا ويمنعه بعده مباشرة", () => {
    const createdAt = new Date("2026-01-15T10:30:00.000Z");
    const deadline = memoEditDeadline(createdAt);
    expect(deadline?.toISOString()).toBe("2026-02-15T10:30:00.000Z");
    expect(canEditMemo(SECRETARY, createdAt, deadline)).toBe(true);
    expect(
      canEditMemo(SECRETARY, createdAt, new Date(deadline!.getTime() + 1))
    ).toBe(false);
  });

  it("يمنع التعديل بعد انقضاء الشهر", () => {
    const createdAt = new Date("2026-01-15T10:30:00.000Z");
    expect(canEditMemo(SECRETARY, createdAt, new Date("2026-02-16T00:00:00.000Z"))).toBe(false);
    expect(canEditMemo(SECRETARY, createdAt, new Date("2027-01-15T10:30:00.000Z"))).toBe(false);
  });

  it("يقبل تاريخ الإنشاء كنص كما يصل من الواجهة", () => {
    expect(
      canEditMemo(SECRETARY, "2026-01-15T10:30:00.000Z", "2026-02-15T10:30:00.000Z")
    ).toBe(true);
    expect(
      canEditMemo(SECRETARY, "2026-01-15T10:30:00.000Z", "2026-02-15T10:30:01.000Z")
    ).toBe(false);
  });

  it("يقلّص نهاية الشهر: 31 كانون الثاني إلى 28 شباط", () => {
    const createdAt = new Date("2025-01-31T09:00:00.000Z");
    expect(memoEditDeadline(createdAt)?.toISOString()).toBe("2025-02-28T09:00:00.000Z");
    expect(canEditMemo(SECRETARY, createdAt, new Date("2025-02-28T09:00:00.000Z"))).toBe(true);
    expect(canEditMemo(SECRETARY, createdAt, new Date("2025-03-01T09:00:00.000Z"))).toBe(false);
  });

  it("يقلّص نهاية الشهر في السنة الكبيسة: 31 كانون الثاني إلى 29 شباط", () => {
    const createdAt = new Date("2024-01-31T09:00:00.000Z");
    expect(memoEditDeadline(createdAt)?.toISOString()).toBe("2024-02-29T09:00:00.000Z");
    expect(canEditMemo(SECRETARY, createdAt, new Date("2024-02-29T09:00:00.000Z"))).toBe(true);
    expect(canEditMemo(SECRETARY, createdAt, new Date("2024-03-01T00:00:00.000Z"))).toBe(false);
  });

  it("يقلّص 31 آذار إلى 30 نيسان ويعبر نهاية السنة", () => {
    expect(
      memoEditDeadline(new Date("2026-03-31T12:00:00.000Z"))?.toISOString()
    ).toBe("2026-04-30T12:00:00.000Z");
    expect(
      memoEditDeadline(new Date("2026-12-15T12:00:00.000Z"))?.toISOString()
    ).toBe("2027-01-15T12:00:00.000Z");
    expect(
      memoEditDeadline(new Date("2026-12-31T12:00:00.000Z"))?.toISOString()
    ).toBe("2027-01-31T12:00:00.000Z");
  });

  it("يمنع أمين السر عند غياب تاريخ إنشاء صالح", () => {
    const now = new Date("2026-02-01T00:00:00.000Z");
    expect(canEditMemo(SECRETARY, null, now)).toBe(false);
    expect(canEditMemo(SECRETARY, undefined, now)).toBe(false);
    expect(canEditMemo(SECRETARY, "ليس تاريخًا", now)).toBe(false);
    expect(memoEditDeadline(null)).toBeNull();
  });
});

describe("الأدوار الأخرى بلا تغيير", () => {
  const createdAt = new Date("2020-01-15T10:30:00.000Z");
  const longAfter = new Date("2030-06-01T00:00:00.000Z");

  it("admin وdata_entry يعدّلان بلا حدّ زمني", () => {
    expect(canEditMemo("admin", createdAt, longAfter)).toBe(true);
    expect(canEditMemo("data_entry", createdAt, longAfter)).toBe(true);
    expect(canEditMemo("admin", null, longAfter)).toBe(true);
    expect(canEditMemo("data_entry", undefined, longAfter)).toBe(true);
  });

  it("reviewer وuser لا يعدّلان حتى داخل الشهر", () => {
    const within = new Date("2020-01-20T00:00:00.000Z");
    expect(canEditMemo("reviewer", createdAt, within)).toBe(false);
    expect(canEditMemo("user", createdAt, within)).toBe(false);
  });

  it("دور مجهول أو غائب لا يعدّل", () => {
    const within = new Date("2020-01-20T00:00:00.000Z");
    expect(canEditMemo("secretary", createdAt, within)).toBe(false);
    expect(canEditMemo("", createdAt, within)).toBe(false);
    expect(canEditMemo(null, createdAt, within)).toBe(false);
    expect(canEditMemo(undefined, createdAt, within)).toBe(false);
  });
});
