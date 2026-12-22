//  import {
//   classifyMemo,
//   type MemoClassification,
// } from "./memoClassification";

// export const MEMOS_PER_FOLDER = 50;
// export const MEMO_PRINT_ROWS_PER_PAGE = 11;

// export type MemoSerialUsage = {
//   memoNumber: string | number;
//   itemCount: string | number;
// };

// export function memoPageCount(itemCount: number): number {
//   return Math.max(
//     1,
//     Math.ceil(Math.max(0, Number(itemCount) || 0) / MEMO_PRINT_ROWS_PER_PAGE)
//   );
// }

// /** Return the next page serial after all stored memo pages in a register/folder. */
// export function nextMemoPageSerial(
//   existingMemos: ReadonlyArray<MemoSerialUsage>
// ): number | null {
//   let lastUsedSerial = 0;
//   for (let index = 0; index < existingMemos.length; index += 1) {
//     const entry = existingMemos[index];
//     const start = Number(entry.memoNumber);
//     if (!Number.isInteger(start) || start < 1 || start > MEMOS_PER_FOLDER)
//       continue;
//     lastUsedSerial = Math.max(
//       lastUsedSerial,
//       start + memoPageCount(Number(entry.itemCount)) - 1
//     );
//   }
//   return lastUsedSerial >= MEMOS_PER_FOLDER ? null : lastUsedSerial + 1;
// }

// export type MemoSerialScopedUsage = MemoSerialUsage & {
//   type: "inbound" | "outbound";
//   classification?: MemoClassification | null;
//   notes?: string | null;
// };

// /**
//  * Next page serial within one folder for one memo type only.
//  * Each memo type (استلام/تسليم/تركيب وتنسيق/إدخال) keeps its own sequence
//  * inside the same folder, so memos of another type never advance it.
//  * Classification is read from the stored marker in notes when present,
//  * falling back to the legacy inference in classifyMemo.
//  */
// export function nextMemoPageSerialForMemoType(
//   existingMemos: ReadonlyArray<MemoSerialScopedUsage>,
//   type: "inbound" | "outbound",
//   classification: MemoClassification
// ): number | null {
//   return nextMemoPageSerial(
//     existingMemos.filter(
//       entry =>
//         entry.type === type &&
//         classifyMemo({
//           type: entry.type,
//           classification: entry.classification,
//           notes: entry.notes,
//         }) === classification
//     )
//   );
// }

// /**
//  * Next serial for one memo type that is actually free in the folder.
//  * The DB unique index is (type, folderNumber, memoNumber): classifications
//  * sharing a direction (purchase/return, adjustment/transfer) cannot reuse a
//  * start number, and page ranges must not overlap either. Start from this
//  * type's own next serial and skip forward past numbers/ranges already taken
//  * by any memo of the same direction in the folder.
//  */
// export function nextAvailableMemoSerial(
//   existingMemos: ReadonlyArray<MemoSerialScopedUsage>,
//   type: "inbound" | "outbound",
//   classification: MemoClassification,
//   pageCount = 1
// ): number | null {
//   const ownNext = nextMemoPageSerialForMemoType(existingMemos, type, classification);
//   if (ownNext === null) return null;
//   const taken = existingMemos
//     .filter(entry => entry.type === type)
//     .map(entry => ({
//       start: Number(entry.memoNumber),
//       pages: memoPageCount(Number(entry.itemCount)),
//     }))
//     .filter(r => Number.isInteger(r.start) && r.start >= 1 && r.start <= MEMOS_PER_FOLDER);
//   for (let candidate = ownNext; candidate + pageCount - 1 <= MEMOS_PER_FOLDER; candidate++) {
//     const clash = taken.some(r =>
//       memoSerialRangesOverlap(candidate, pageCount, r.start, r.pages)
//     );
//     if (!clash) return candidate;
//   }
//   return null;
// }

// export function memoSerialRangeFits(start: number, pageCount: number): boolean {
//   return (
//     Number.isInteger(start) &&
//     start >= 1 &&
//     Number.isInteger(pageCount) &&
//     pageCount >= 1 &&
//     start + pageCount - 1 <= MEMOS_PER_FOLDER
//   );
// }

// export function memoSerialRangesOverlap(
//   firstStart: number,
//   firstPageCount: number,
//   secondStart: number,
//   secondPageCount: number
// ): boolean {
//   const firstEnd = firstStart + firstPageCount - 1;
//   const secondEnd = secondStart + secondPageCount - 1;
//   return firstStart <= secondEnd && secondStart <= firstEnd;
// }
 import {
  classifyMemo,
  type MemoClassification,
} from "./memoClassification";

export const MEMOS_PER_FOLDER = 50;
export const MEMO_PRINT_ROWS_PER_PAGE = 11;

export type MemoSerialUsage = {
  memoNumber: string | number;
  itemCount: string | number;
};

export function memoPageCount(itemCount: number): number {
  return Math.max(
    1,
    Math.ceil(Math.max(0, Number(itemCount) || 0) / MEMO_PRINT_ROWS_PER_PAGE)
  );
}

/** Return the next page serial after all stored memo pages in a register/folder. */
export function nextMemoPageSerial(
  existingMemos: ReadonlyArray<MemoSerialUsage>
): number | null {
  let lastUsedSerial = 0;
  for (let index = 0; index < existingMemos.length; index += 1) {
    const entry = existingMemos[index];
    const start = Number(entry.memoNumber);
    if (!Number.isInteger(start) || start < 1 || start > MEMOS_PER_FOLDER)
      continue;
    lastUsedSerial = Math.max(
      lastUsedSerial,
      start + memoPageCount(Number(entry.itemCount)) - 1
    );
  }
  return lastUsedSerial >= MEMOS_PER_FOLDER ? null : lastUsedSerial + 1;
}

export type MemoSerialScopedUsage = MemoSerialUsage & {
  type: "inbound" | "outbound";
  classification?: MemoClassification | null;
  notes?: string | null;
};

/**
 * Next page serial within one folder for one memo type only.
 * Each memo type (استلام/تسليم/تركيب وتنسيق/إدخال) keeps its own sequence
 * inside the same folder, so memos of another type never advance it.
 * Classification is read from the stored marker in notes when present,
 * falling back to the legacy inference in classifyMemo.
 */
export function nextMemoPageSerialForMemoType(
  existingMemos: ReadonlyArray<MemoSerialScopedUsage>,
  type: "inbound" | "outbound",
  classification: MemoClassification
): number | null {
  return nextMemoPageSerial(
    existingMemos.filter(
      entry =>
        entry.type === type &&
        classifyMemo({
          type: entry.type,
          classification: entry.classification,
          notes: entry.notes,
        }) === classification
    )
  );
}

/**
 * Next serial for one memo classification inside one folder.
 * Each classification owns an independent sequence, so inbound purchase
 * (استلام) and inbound return (إدخال) may both use serial 1 in the same folder.
 */
export function nextAvailableMemoSerial(
  existingMemos: ReadonlyArray<MemoSerialScopedUsage>,
  type: "inbound" | "outbound",
  classification: MemoClassification,
  pageCount = 1
): number | null {
  const ownNext = nextMemoPageSerialForMemoType(existingMemos, type, classification);
  if (ownNext === null || !memoSerialRangeFits(ownNext, pageCount)) return null;
  return ownNext;
}

export function memoSerialRangeFits(start: number, pageCount: number): boolean {
  return (
    Number.isInteger(start) &&
    start >= 1 &&
    Number.isInteger(pageCount) &&
    pageCount >= 1 &&
    start + pageCount - 1 <= MEMOS_PER_FOLDER
  );
}

export function memoSerialRangesOverlap(
  firstStart: number,
  firstPageCount: number,
  secondStart: number,
  secondPageCount: number
): boolean {
  const firstEnd = firstStart + firstPageCount - 1;
  const secondEnd = secondStart + secondPageCount - 1;
  return firstStart <= secondEnd && secondStart <= firstEnd;
}
