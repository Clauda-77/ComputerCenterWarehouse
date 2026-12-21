import { describe, expect, it } from "vitest";
import {
  classifyStock,
  emptyAlerts,
  getAlerts,
  isOldDraft,
  isUnmatchedReconciliation,
} from "./alerts";

describe("classifyStock", () => {
  it("classifies zero and negative quantities as zero", () => {
    expect(classifyStock(0, 10)).toBe("zero");
    expect(classifyStock("0.000", "0")).toBe("zero");
    expect(classifyStock(-3, 0)).toBe("zero");
  });

  it("uses minimumStock as threshold when it is > 0 (boundary inclusive)", () => {
    expect(classifyStock(10, 10)).toBe("low");
    expect(classifyStock(9.5, 10)).toBe("low");
    expect(classifyStock(10.001, 10)).toBeNull();
    // minimumStock below the default: threshold is minimumStock, not 5.
    expect(classifyStock(3, 3)).toBe("low");
    expect(classifyStock(4, 3)).toBeNull();
  });

  it("falls back to threshold 5 when minimumStock is 0/missing", () => {
    expect(classifyStock(5, 0)).toBe("low");
    expect(classifyStock(1, "0.000")).toBe("low");
    expect(classifyStock(5, null)).toBe("low");
    expect(classifyStock(5, undefined)).toBe("low");
    expect(classifyStock(6, 0)).toBeNull();
    expect(classifyStock(100, 0)).toBeNull();
  });

  it("accepts decimal strings and ignores non-numeric quantities", () => {
    expect(classifyStock("2.500", "3.000")).toBe("low");
    expect(classifyStock("abc", 3)).toBeNull();
    expect(classifyStock(null, 3)).toBeNull();
    expect(classifyStock(undefined, 3)).toBeNull();
  });
});

describe("isOldDraft", () => {
  const now = new Date(Date.UTC(2026, 11, 14, 12, 0, 0));
  const daysAgo = (days: number) =>
    new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  it("flags draft/pending_review older than 7 days", () => {
    expect(isOldDraft("draft", daysAgo(8), now)).toBe(true);
    expect(isOldDraft("pending_review", daysAgo(30), now)).toBe(true);
  });

  it("does not flag at exactly 7 days or younger (boundary)", () => {
    expect(isOldDraft("draft", daysAgo(7), now)).toBe(false);
    expect(isOldDraft("draft", daysAgo(6.9), now)).toBe(false);
    expect(isOldDraft("draft", new Date(daysAgo(7).getTime() - 1), now)).toBe(
      true
    );
  });

  it("never flags other statuses or invalid dates", () => {
    expect(isOldDraft("approved", daysAgo(90), now)).toBe(false);
    expect(isOldDraft("rejected", daysAgo(90), now)).toBe(false);
    expect(isOldDraft("cancelled", daysAgo(90), now)).toBe(false);
    expect(isOldDraft("draft", "not-a-date", now)).toBe(false);
  });

  it("accepts ISO date strings", () => {
    expect(isOldDraft("draft", daysAgo(10).toISOString(), now)).toBe(true);
  });
});

describe("isUnmatchedReconciliation", () => {
  it("flags mismatch and not_found regardless of amount", () => {
    expect(isUnmatchedReconciliation("mismatch", "12.50")).toBe(true);
    expect(isUnmatchedReconciliation("mismatch", 0)).toBe(true);
    expect(isUnmatchedReconciliation("not_found", "0.00")).toBe(true);
  });

  it("flags pending only with a non-zero difference", () => {
    expect(isUnmatchedReconciliation("pending", "0.01")).toBe(true);
    expect(isUnmatchedReconciliation("pending", -5)).toBe(true);
    expect(isUnmatchedReconciliation("pending", "0.00")).toBe(false);
    expect(isUnmatchedReconciliation("pending", 0)).toBe(false);
    expect(isUnmatchedReconciliation("pending", null)).toBe(false);
  });

  it("never flags matched or waived", () => {
    expect(isUnmatchedReconciliation("matched", 100)).toBe(false);
    expect(isUnmatchedReconciliation("waived", 100)).toBe(false);
  });
});

describe("getAlerts scoping", () => {
  it("returns empty alerts for an empty warehouse scope without querying", async () => {
    await expect(getAlerts([])).resolves.toEqual(emptyAlerts());
  });
});
