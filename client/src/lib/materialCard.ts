// // // // import { displayMemoNumber } from "./memoNumber";

// // // // export type MaterialCardMovement = {
// // // //   memoNumber: string | null;
// // // //   memoType?: string;
// // // //   memoNotes?: string | null;
// // // //   referenceNumber?: string | null;
// // // //   sourceMemoNumber?: string | null;
// // // //   folderNumber?: string | null;
// // // //   memoDate: Date | string | null;
// // // //   occurredAt: Date | string;
// // // //   movementType: "opening" | "inbound" | "outbound" | "adjustment" | "transfer_in" | "transfer_out";
// // // //   quantityIn: string | number;
// // // //   quantityOut: string | number;
// // // //   partyName: string | null;
// // // //   notes: string | null;
// // // // };

// // // // const movementLabel: Record<MaterialCardMovement["movementType"], string> = {
// // // //   opening: "رصيد افتتاحي",
// // // //   inbound: "مذكرة استلام",
// // // //   outbound: "مذكرة تسليم",
// // // //   adjustment: "مذكرة تسوية",
// // // //   transfer_in: "تحويل وارد",
// // // //   transfer_out: "تحويل صادر",
// // // // };

// // // // export function buildMaterialCardRows(movements: MaterialCardMovement[], openingQuantity: string | number, fromDate?: string, toDate?: string, currentYear = new Date().getFullYear(), annualRolloverQuantity: string | number = 0) {
// // // //   const includesAnnualRollover = !fromDate && !toDate;
// // // //   const firstDayOfCurrentYear = new Date(currentYear, 0, 1).getTime();
// // // //   let balance = Number(openingQuantity || 0);
// // // //   const from = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : Number.NEGATIVE_INFINITY;
// // // //   const to = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : Number.POSITIVE_INFINITY;
// // // //   const movementPriority = (movement: MaterialCardMovement) => {
// // // //     if (movement.movementType === "opening") return 0;
// // // //     if (movement.movementType === "inbound" || movement.movementType === "transfer_in") return 1;
// // // //     return 2;
// // // //   };
// // // //   const sorted = [...movements].sort((left, right) => {
// // // //     const leftTime = new Date(left.occurredAt).getTime();
// // // //     const rightTime = new Date(right.occurredAt).getTime();
// // // //     const leftDay = new Date(leftTime).setHours(0, 0, 0, 0);
// // // //     const rightDay = new Date(rightTime).setHours(0, 0, 0, 0);
// // // //     return leftDay - rightDay || movementPriority(left) - movementPriority(right) || leftTime - rightTime;
// // // //   });
// // // //   const rolloverBalance = includesAnnualRollover ? Number(annualRolloverQuantity || 0) : balance;
// // // //   if (includesAnnualRollover) balance = rolloverBalance;
// // // //   const rows: Array<Array<string | number | null>> = includesAnnualRollover
// // // //     ? [[1, "مدور", "", `31/12/${currentYear - 1}`, "", "", rolloverBalance, "", "", "جرد نهاية السنة"]]
// // // //     : [];
// // // //   for (const movement of sorted) {
// // // //     const quantityIn = Number(movement.quantityIn || 0);
// // // //     const quantityOut = Number(movement.quantityOut || 0);
// // // //     const occurredAt = new Date(movement.occurredAt).getTime();
// // // //     if (includesAnnualRollover && occurredAt < firstDayOfCurrentYear) continue;
// // // //     balance += quantityIn - quantityOut;
// // // //     if (occurredAt < from || occurredAt > to) continue;
// // // //     const memoNumber = displayMemoNumber(movement.sourceMemoNumber, movement.memoNumber);
// // // //     const folderNumber = movement.folderNumber?.trim();
// // // //     const documentNumber = folderNumber && memoNumber
// // // //       ? `${folderNumber} / ${memoNumber}`
// // // //       : folderNumber || memoNumber;
// // // //     rows.push([rows.length + 1, movementLabel[movement.movementType], documentNumber, movement.memoDate ? new Date(movement.memoDate).toLocaleDateString("ar-SY") : "", quantityIn || "", quantityOut || "", balance, new Date(movement.occurredAt).toLocaleDateString("ar-SY"), movement.partyName || "", movement.notes || ""]);
// // // //   }
// // // //   return rows;
// // // // }



// // // import { displayMemoNumber } from "./memoNumber";

// // // export type MaterialCardMovement = {
// // //   memoNumber: string | null;
// // //   memoType?: string;
// // //   memoNotes?: string | null;
// // //   referenceNumber?: string | null;
// // //   sourceMemoNumber?: string | null;
// // //   folderNumber?: string | null;
// // //   memoDate: Date | string | null;
// // //   occurredAt: Date | string;
// // //   movementType: "opening" | "inbound" | "outbound" | "adjustment" | "inventory_count" | "transfer_in" | "transfer_out";
// // //   quantityIn: string | number;
// // //   quantityOut: string | number;
// // //   partyName: string | null;
// // //   notes: string | null;
// // // };

// // // const movementLabel: Record<MaterialCardMovement["movementType"], string> = {
// // //   opening: "رصيد افتتاحي",
// // //   inbound: "مذكرة استلام",
// // //   outbound: "مذكرة تسليم",
// // //   adjustment: "مذكرة تسوية",
// // //   inventory_count: "رصيد مدور",
// // //   transfer_in: "تحويل وارد",
// // //   transfer_out: "تحويل صادر",
// // // };

// // // export function buildMaterialCardRows(movements: MaterialCardMovement[], openingQuantity: string | number, fromDate?: string, toDate?: string, currentYear = new Date().getFullYear(), annualRolloverQuantity: string | number = 0) {
// // //   const includesAnnualRollover = !fromDate && !toDate;
// // //   const firstDayOfCurrentYear = new Date(currentYear, 0, 1).getTime();
// // //   let balance = Number(openingQuantity || 0);
// // //   const from = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : Number.NEGATIVE_INFINITY;
// // //   const to = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : Number.POSITIVE_INFINITY;
// // //   const movementPriority = (movement: MaterialCardMovement) => {
// // //     if (movement.movementType === "opening") return 0;
// // //     if (movement.movementType === "inbound" || movement.movementType === "transfer_in") return 1;
// // //     return 2;
// // //   };
// // //   const sorted = [...movements].sort((left, right) => {
// // //     const leftTime = new Date(left.occurredAt).getTime();
// // //     const rightTime = new Date(right.occurredAt).getTime();
// // //     const leftDay = new Date(leftTime).setHours(0, 0, 0, 0);
// // //     const rightDay = new Date(rightTime).setHours(0, 0, 0, 0);
// // //     return leftDay - rightDay || movementPriority(left) - movementPriority(right) || leftTime - rightTime;
// // //   });
// // //   const rolloverBalance = includesAnnualRollover ? Number(annualRolloverQuantity || 0) : balance;
// // //   if (includesAnnualRollover) balance = rolloverBalance;
// // //   const rows: Array<Array<string | number | null>> = includesAnnualRollover
// // //     ? [[1, "مدور", "", `31/12/${currentYear - 1}`, "", "", rolloverBalance, "", "", "جرد نهاية السنة"]]
// // //     : [];
// // //   for (const movement of sorted) {
// // //     const quantityIn = Number(movement.quantityIn || 0);
// // //     const quantityOut = Number(movement.quantityOut || 0);
// // //     const occurredAt = new Date(movement.occurredAt).getTime();
// // //     if (includesAnnualRollover && occurredAt < firstDayOfCurrentYear) continue;
// // //     balance += quantityIn - quantityOut;
// // //     if (occurredAt < from || occurredAt > to) continue;
// // //     const memoNumber = displayMemoNumber(movement.sourceMemoNumber, movement.memoNumber);
// // //     const folderNumber = movement.folderNumber?.trim();
// // //     const documentNumber = folderNumber && memoNumber
// // //       ? `${folderNumber} / ${memoNumber}`
// // //       : folderNumber || memoNumber;
// // //     rows.push([rows.length + 1, movementLabel[movement.movementType], documentNumber, movement.memoDate ? new Date(movement.memoDate).toLocaleDateString("ar-SY") : "", quantityIn || "", quantityOut || "", balance, new Date(movement.occurredAt).toLocaleDateString("ar-SY"), movement.partyName || "", movement.notes || ""]);
// // //   }
// // //   return rows;
// // // }




// // import { displayMemoNumber } from "./memoNumber";

// // export type MaterialCardMovement = {
// //   memoNumber: string | null;
// //   memoType?: string;
// //   memoNotes?: string | null;
// //   referenceNumber?: string | null;
// //   sourceMemoNumber?: string | null;
// //   folderNumber?: string | null;
// //   memoDate: Date | string | null;
// //   occurredAt: Date | string;
// //   movementType: "opening" | "inbound" | "outbound" | "adjustment" | "inventory_count" | "transfer_in" | "transfer_out";
// //   quantityIn: string | number;
// //   quantityOut: string | number;
// //   partyName: string | null;
// //   notes: string | null;
// // };

// // const movementLabel: Record<MaterialCardMovement["movementType"], string> = {
// //   opening: "رصيد افتتاحي",
// //   inbound: "مذكرة استلام",
// //   outbound: "مذكرة تسليم",
// //   adjustment: "مذكرة تسوية",
// //   inventory_count: "رصيد مدور",
// //   transfer_in: "تحويل وارد",
// //   transfer_out: "تحويل صادر",
// // };

// // export function buildMaterialCardRows(movements: MaterialCardMovement[], openingQuantity: string | number, fromDate?: string, toDate?: string, currentYear = new Date().getFullYear(), annualRolloverQuantity: string | number = 0) {
// //   const includesAnnualRollover = !fromDate && !toDate;
// //   const firstDayOfCurrentYear = new Date(currentYear, 0, 1).getTime();
// //   let balance = Number(openingQuantity || 0);
// //   const from = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : Number.NEGATIVE_INFINITY;
// //   const to = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : Number.POSITIVE_INFINITY;
// //   const movementPriority = (movement: MaterialCardMovement) => {
// //     if (movement.movementType === "opening") return 0;
// //     if (movement.movementType === "inbound" || movement.movementType === "transfer_in") return 1;
// //     return 2;
// //   };
// //   const sorted = [...movements].sort((left, right) => {
// //     const leftTime = new Date(left.occurredAt).getTime();
// //     const rightTime = new Date(right.occurredAt).getTime();
// //     const leftDay = new Date(leftTime).setHours(0, 0, 0, 0);
// //     const rightDay = new Date(rightTime).setHours(0, 0, 0, 0);
// //     return leftDay - rightDay || movementPriority(left) - movementPriority(right) || leftTime - rightTime;
// //   });
// //   const annualInventoryCount = includesAnnualRollover
// //     ? [...sorted].reverse().find(movement => (
// //       movement.movementType === "inventory_count" &&
// //       new Date(movement.occurredAt).getTime() >= firstDayOfCurrentYear
// //     ))
// //     : undefined;
// //   let rolloverBalance = includesAnnualRollover ? Number(annualRolloverQuantity || 0) : balance;
// //   if (annualInventoryCount) {
// //     rolloverBalance = Number(annualRolloverQuantity || 0);
// //     for (const movement of sorted) {
// //       const occurredAt = new Date(movement.occurredAt).getTime();
// //       if (occurredAt < firstDayOfCurrentYear) continue;
// //       rolloverBalance += Number(movement.quantityIn || 0) - Number(movement.quantityOut || 0);
// //       if (movement === annualInventoryCount) break;
// //     }
// //   }
// //   if (includesAnnualRollover) balance = rolloverBalance;
// //   const rows: Array<Array<string | number | null>> = includesAnnualRollover
// //     ? [[1, "مدور", "", `31/12/${currentYear - 1}`, "", "", rolloverBalance, "", "", "جرد نهاية السنة"]]
// //     : [];
// //   for (const movement of sorted) {
// //     if (movement === annualInventoryCount) continue;
// //     const quantityIn = Number(movement.quantityIn || 0);
// //     const quantityOut = Number(movement.quantityOut || 0);
// //     const occurredAt = new Date(movement.occurredAt).getTime();
// //     if (includesAnnualRollover && occurredAt < firstDayOfCurrentYear) continue;
// //     balance += quantityIn - quantityOut;
// //     if (occurredAt < from || occurredAt > to) continue;
// //     const memoNumber = displayMemoNumber(movement.sourceMemoNumber, movement.memoNumber);
// //     const folderNumber = movement.folderNumber?.trim();
// //     const documentNumber = folderNumber && memoNumber
// //       ? `${folderNumber} / ${memoNumber}`
// //       : folderNumber || memoNumber;
// //     rows.push([rows.length + 1, movementLabel[movement.movementType], documentNumber, movement.memoDate ? new Date(movement.memoDate).toLocaleDateString("ar-SY") : "", quantityIn || "", quantityOut || "", balance, new Date(movement.occurredAt).toLocaleDateString("ar-SY"), movement.partyName || "", movement.notes || ""]);
// //   }
// //   return rows;
// // }


// import { displayMemoNumber } from "./memoNumber";

// export type MaterialCardMovement = {
//   memoNumber: string | null;
//   memoType?: string;
//   memoNotes?: string | null;
//   referenceNumber?: string | null;
//   sourceMemoNumber?: string | null;
//   folderNumber?: string | null;
//   memoDate: Date | string | null;
//   occurredAt: Date | string;
//   movementType: "opening" | "inbound" | "outbound" | "adjustment" | "transfer_in" | "transfer_out";
//   quantityIn: string | number;
//   quantityOut: string | number;
//   partyName: string | null;
//   notes: string | null;
// };

// const movementLabel: Record<MaterialCardMovement["movementType"], string> = {
//   opening: "رصيد افتتاحي",
//   inbound: "مذكرة استلام",
//   outbound: "مذكرة تسليم",
//   adjustment: "مذكرة تسوية",
//   transfer_in: "تحويل وارد",
//   transfer_out: "تحويل صادر",
// };

// export function buildMaterialCardRows(movements: MaterialCardMovement[], openingQuantity: string | number, fromDate?: string, toDate?: string, currentYear = new Date().getFullYear(), annualRolloverQuantity: string | number = 0) {
//   const includesAnnualRollover = !fromDate && !toDate;
//   const firstDayOfCurrentYear = new Date(currentYear, 0, 1).getTime();
//   let balance = Number(openingQuantity || 0);
//   const from = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : Number.NEGATIVE_INFINITY;
//   const to = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : Number.POSITIVE_INFINITY;
//   const movementPriority = (movement: MaterialCardMovement) => {
//     if (movement.movementType === "opening") return 0;
//     if (movement.movementType === "inbound" || movement.movementType === "transfer_in") return 1;
//     return 2;
//   };
//   const sorted = [...movements].sort((left, right) => {
//     const leftTime = new Date(left.occurredAt).getTime();
//     const rightTime = new Date(right.occurredAt).getTime();
//     const leftDay = new Date(leftTime).setHours(0, 0, 0, 0);
//     const rightDay = new Date(rightTime).setHours(0, 0, 0, 0);
//     return leftDay - rightDay || movementPriority(left) - movementPriority(right) || leftTime - rightTime;
//   });
//   const isAnnualInventoryMovement = (movement: MaterialCardMovement) => (
//     new Date(movement.occurredAt).getTime() >= firstDayOfCurrentYear &&
//     (
//       movement.movementType === "opening" ||
//       (movement.movementType === "adjustment" && !movement.memoNumber && !movement.partyName)
//     )
//   );
//   const annualInventoryCount = includesAnnualRollover
//     ? [...sorted].reverse().find(isAnnualInventoryMovement)
//     : undefined;
//   let rolloverBalance = includesAnnualRollover ? Number(annualRolloverQuantity || 0) : balance;
//   if (annualInventoryCount) {
//     rolloverBalance = Number(annualRolloverQuantity || 0);
//     for (const movement of sorted) {
//       const occurredAt = new Date(movement.occurredAt).getTime();
//       if (occurredAt < firstDayOfCurrentYear) continue;
//       rolloverBalance += Number(movement.quantityIn || 0) - Number(movement.quantityOut || 0);
//       if (movement === annualInventoryCount) break;
//     }
//   }
//   if (includesAnnualRollover) balance = rolloverBalance;
//   const rows: Array<Array<string | number | null>> = includesAnnualRollover
//     ? [[1, "مدور", "", `31/12/${currentYear - 1}`, "", "", rolloverBalance, "", "", "جرد نهاية السنة"]]
//     : [];
//   for (const movement of sorted) {
//     if (movement === annualInventoryCount) continue;
//     const quantityIn = Number(movement.quantityIn || 0);
//     const quantityOut = Number(movement.quantityOut || 0);
//     const occurredAt = new Date(movement.occurredAt).getTime();
//     if (includesAnnualRollover && occurredAt < firstDayOfCurrentYear) continue;
//     balance += quantityIn - quantityOut;
//     if (occurredAt < from || occurredAt > to) continue;
//     const memoNumber = displayMemoNumber(movement.sourceMemoNumber, movement.memoNumber);
//     const folderNumber = movement.folderNumber?.trim();
//     const documentNumber = folderNumber && memoNumber
//       ? `${folderNumber} / ${memoNumber}`
//       : folderNumber || memoNumber;
//     rows.push([rows.length + 1, movementLabel[movement.movementType], documentNumber, movement.memoDate ? new Date(movement.memoDate).toLocaleDateString("ar-SY") : "", quantityIn || "", quantityOut || "", balance, new Date(movement.occurredAt).toLocaleDateString("ar-SY"), movement.partyName || "", movement.notes || ""]);
//   }
//   return rows;
// }
import { displayMemoNumber } from "./memoNumber";

export type MaterialCardMovement = {
  memoNumber: string | null;
  memoType?: string;
  memoNotes?: string | null;
  referenceNumber?: string | null;
  sourceMemoNumber?: string | null;
  folderNumber?: string | null;
  memoDate: Date | string | null;
  occurredAt: Date | string;
  movementType: "opening" | "inbound" | "outbound" | "adjustment" | "inventory_count" | "transfer_in" | "transfer_out";
  quantityIn: string | number;
  quantityOut: string | number;
  partyName: string | null;
  notes: string | null;
};

const movementLabel: Record<MaterialCardMovement["movementType"], string> = {
  opening: "رصيد افتتاحي",
  inbound: "مذكرة استلام",
  outbound: "مذكرة تسليم",
  adjustment: "مذكرة تسوية",
  inventory_count: "جرد فعلي",
  transfer_in: "تحويل وارد",
  transfer_out: "تحويل صادر",
};

export function carriedBalance(movements: MaterialCardMovement[], openingQuantity: string | number, currentYear = new Date().getFullYear()) {
  const firstDay = new Date(currentYear, 0, 1).getTime();
  return movements
    .filter(movement => new Date(movement.occurredAt).getTime() < firstDay)
    .reduce((sum, movement) => sum + Number(movement.quantityIn || 0) - Number(movement.quantityOut || 0), Number(openingQuantity || 0));
}

export function buildMaterialCardRows(movements: MaterialCardMovement[], openingQuantity: string | number, fromDate?: string, toDate?: string, currentYear = new Date().getFullYear(), annualRolloverQuantity: string | number = 0) {
  const includesAnnualRollover = !fromDate && !toDate;
  const firstDayOfCurrentYear = new Date(currentYear, 0, 1).getTime();
  let balance = Number(openingQuantity || 0);
  const from = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : Number.NEGATIVE_INFINITY;
  const to = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : Number.POSITIVE_INFINITY;
  const movementPriority = (movement: MaterialCardMovement) => {
    if (movement.movementType === "opening") return 0;
    if (movement.movementType === "inbound" || movement.movementType === "transfer_in") return 1;
    return 2;
  };
  const sorted = [...movements].sort((left, right) => {
    const leftTime = new Date(left.occurredAt).getTime();
    const rightTime = new Date(right.occurredAt).getTime();
    const leftDay = new Date(leftTime).setHours(0, 0, 0, 0);
    const rightDay = new Date(rightTime).setHours(0, 0, 0, 0);
    return leftDay - rightDay || movementPriority(left) - movementPriority(right) || leftTime - rightTime;
  });
  const isAnnualInventoryMovement = (movement: MaterialCardMovement) => (
    new Date(movement.occurredAt).getTime() >= firstDayOfCurrentYear &&
    (
      movement.movementType === "opening" ||
      ((movement.movementType === "adjustment" || movement.movementType === "inventory_count") && !movement.memoNumber && !movement.partyName)
    )
  );
  const annualInventoryCount = includesAnnualRollover
    ? [...sorted].reverse().find(isAnnualInventoryMovement)
    : undefined;
  let rolloverBalance = includesAnnualRollover ? Number(annualRolloverQuantity || 0) : balance;
  if (annualInventoryCount) {
    rolloverBalance = Number(annualRolloverQuantity || 0);
    rolloverBalance += Number(annualInventoryCount.quantityIn || 0) - Number(annualInventoryCount.quantityOut || 0);
  }
  if (includesAnnualRollover) balance = rolloverBalance;
  const rows: Array<Array<string | number | null>> = includesAnnualRollover
    ? [[1, "مدور", "", `31/12/${currentYear - 1}`, "", "", rolloverBalance, "", "", "جرد نهاية السنة"]]
    : [];
  for (const movement of sorted) {
    if (movement === annualInventoryCount) continue;
    const quantityIn = Number(movement.quantityIn || 0);
    const quantityOut = Number(movement.quantityOut || 0);
    const occurredAt = new Date(movement.occurredAt).getTime();
    if (includesAnnualRollover && occurredAt < firstDayOfCurrentYear) continue;
    balance += quantityIn - quantityOut;
    if (occurredAt < from || occurredAt > to) continue;
    const memoNumber = displayMemoNumber(movement.sourceMemoNumber, movement.memoNumber);
    const folderNumber = movement.folderNumber?.trim();
    const documentNumber = folderNumber && memoNumber
      ? `${folderNumber} / ${memoNumber}`
      : folderNumber || memoNumber;
    rows.push([rows.length + 1, movementLabel[movement.movementType], documentNumber, movement.memoDate ? new Date(movement.memoDate).toLocaleDateString("ar-SY") : "", quantityIn || "", quantityOut || "", balance, new Date(movement.occurredAt).toLocaleDateString("ar-SY"), movement.partyName || "", movement.notes || ""]);
  }
  return rows;
}
