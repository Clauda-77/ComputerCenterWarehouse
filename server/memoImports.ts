// import { and, desc, eq, inArray, like, sql } from "drizzle-orm";
// import { inventoryBalances, materials, memoItems, memoRemovedItems, memos, stockMovements, warehouses } from "../drizzle/schema";
// import { getDb, getNextMemoSerialNumber, legacyMemoClassification } from "./db";

// export const SCRAP_WAREHOUSE = "مستودع المنسقات";

// const requireDb = async () => {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db;
// };

// // كل مادة تدخل مستودع المنسقات تصبح مادة مستقلة ينتهي اسمها بكلمة «منسقة»
// export async function toScrapMaterial(tx: any, materialId: number, newName?: string) {
//   const [source] = await tx.select().from(materials).where(eq(materials.id, materialId)).limit(1);
//   if (!source) throw new Error("المادة غير موجودة.");
//   const base = (newName?.trim() || source.name).trim();
//   const name = /منسق[ةه]?$/.test(base) ? base : `${base} منسقة`;
//   const [existing] = await tx.select({ id: materials.id }).from(materials)
//     .where(and(eq(materials.name, name), eq(materials.unit, source.unit))).limit(1);
//   if (existing) return existing.id as number;
//   const [result] = await tx.insert(materials).values({ code: source.code, name, unit: source.unit });
//   return Number(result.insertId);
// }

// const itemsOf = (db: any, memoId: number) =>
//   db.select({
//     materialId: memoItems.materialId,
//     quantity: memoItems.quantity,
//     notes: memoItems.notes,
//     name: materials.name,
//     unit: materials.unit,
//     code: materials.code,
//   }).from(memoItems).innerJoin(materials, eq(memoItems.materialId, materials.id))
//     .where(eq(memoItems.memoId, memoId));

// // المواد المشالة المسجلة على محضر التركيب
// export const removedItemsOf = (db: any, memoId: number) =>
//   db.select({
//     materialId: memoRemovedItems.materialId,
//     quantity: memoRemovedItems.quantity,
//     condition: memoRemovedItems.condition,
//     name: materials.name,
//   }).from(memoRemovedItems).innerJoin(materials, eq(memoRemovedItems.materialId, materials.id))
//     .where(eq(memoRemovedItems.memoId, memoId));

// export async function removedItems(memoId: number) {
//   return removedItemsOf(await requireDb(), memoId);
// }

// // إذا سُجلت مواد مشالة فهي التي تُستورد، وإلا مواد المحضر
// const importableItems = async (db: any, memoId: number) => {
//   const removed = await removedItemsOf(db, memoId);
//   return removed.length
//     ? removed.map((item: any) => ({ ...item, notes: item.condition }))
//     : itemsOf(db, memoId);
// };

// async function listByClass(type: "inbound" | "outbound", classification: string, warehouseId?: number) {
//   const db = await requireDb();
//   const rows = await db.select({
//     id: memos.id, type: memos.type, notes: memos.notes, memoNumber: memos.memoNumber,
//     memoDate: memos.memoDate, warehouseName: warehouses.name,
//   }).from(memos).innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .where(and(
//       eq(memos.type, type),
//       eq(memos.status, "approved"),
//       warehouseId ? eq(memos.warehouseId, warehouseId) : undefined,
//       classification === "transfer" ? like(memos.notes, "%__memo_classification:transfer__%") : undefined,
//     ))
//     .orderBy(desc(memos.memoDate), desc(memos.id))
//     .limit(500);
//   return rows.filter(row => legacyMemoClassification(row.type, row.notes) === classification);
// }

// export const listReceipts = (warehouseId: number) => listByClass("inbound", "purchase", warehouseId);
// export const receiptItems = async (memoId: number, warehouseId: number) => {
//   const db = await requireDb();
//   const [memo] = await db.select({
//     partyId: memos.partyId,
//     memoDate: memos.memoDate,
//     folderNumber: memos.folderNumber,
//     orderNumber: memos.orderNumber,
//     orderDate: memos.orderDate,
//     invoiceNumber: memos.invoiceNumber,
//     invoiceDate: memos.invoiceDate,
//     referenceNumber: memos.referenceNumber,
//   }).from(memos)
//     .where(and(eq(memos.id, memoId), eq(memos.warehouseId, warehouseId), eq(memos.type, "inbound"))).limit(1);
//   if (!memo) throw new Error("مذكرة الاستلام غير موجودة في هذا المستودع.");
//   return { header: memo, items: await itemsOf(db, memoId) };
// };

// async function isScrapWarehouse(db: any, warehouseId: number) {
//   const [row] = await db.select({ name: warehouses.name }).from(warehouses)
//     .where(eq(warehouses.id, warehouseId)).limit(1);
//   return row?.name === SCRAP_WAREHOUSE;
// }

// export async function listInstallations(scrapWarehouseId: number) {
//   const db = await requireDb();
//   if (!(await isScrapWarehouse(db, scrapWarehouseId))) return { allowed: false, total: 0, rows: [] };
//   const rows = await listByClass("outbound", "transfer");
//   if (!rows.length) return { allowed: true, total: 0, rows: [] };
//   const imported = await db.select({ id: memos.relatedMemoId }).from(memos).where(and(
//     eq(memos.warehouseId, scrapWarehouseId),
//     inArray(memos.relatedMemoId, rows.map(row => row.id)),
//   ));
//   const done = new Set(imported.map(row => row.id));
//   const pending = rows.filter(row => !done.has(row.id));
//   return {
//     allowed: true,
//     total: pending.length,
//     rows: await Promise.all(pending.slice(0, 30)
//       .map(async row => ({ ...row, items: await importableItems(db, row.id) }))),
//   };
// }

// export async function importInstallation(input: {
//   sourceMemoId: number;
//   warehouseId: number;
//   createdBy: number;
//   items: { materialId: number; name: string; quantity: number; notes?: string }[];
// }) {
//   const db = await requireDb();
//   return db.transaction(async tx => {
//     if (!(await isScrapWarehouse(tx, input.warehouseId)))
//       throw new Error(`الاستيراد من محضر التركيب يتم من «${SCRAP_WAREHOUSE}» فقط.`);
//     const [source] = await tx.select().from(memos).where(eq(memos.id, input.sourceMemoId)).limit(1).for("update");
//     if (!source || source.type !== "outbound" || source.status !== "approved" ||
//         legacyMemoClassification(source.type, source.notes) !== "transfer")
//       throw new Error("محضر التركيب غير موجود.");
//     const [existing] = await tx.select({ id: memos.id }).from(memos)
//       .where(and(eq(memos.relatedMemoId, source.id), eq(memos.warehouseId, input.warehouseId))).limit(1);
//     if (existing) throw new Error("تم استيراد هذا المحضر مسبقًا.");

//     const folderNumber = source.folderNumber?.trim() || String(new Date().getFullYear());
//     const memoNumber = await getNextMemoSerialNumber("inbound", "return", folderNumber);
//     const now = new Date();
//     const [inserted] = await tx.insert(memos).values({
//       type: "inbound", memoNumber, folderNumber, status: "approved",
//       warehouseId: input.warehouseId, relatedMemoId: source.id,
//       sourceMemoNumber: source.memoNumber, memoDate: source.memoDate,
//       partyId: source.partyId,
//       orderNumber: source.orderNumber, orderDate: source.orderDate,
//       invoiceNumber: source.invoiceNumber, invoiceDate: source.invoiceDate,
//       referenceNumber: source.referenceNumber,
//       notes: "__memo_classification:return__ استيراد منسقات من محضر تركيب وتنسيق",
//       createdBy: input.createdBy, reviewedBy: input.createdBy, reviewedAt: now,
//       approvedBy: input.createdBy, approvedAt: now,
//     });
//     const memoId = Number(inserted.insertId);

//     for (const item of input.items) {
//       const materialId = await toScrapMaterial(tx, item.materialId, item.name);
//       const quantity = String(item.quantity);
//       const [line] = await tx.insert(memoItems).values({ memoId, materialId, quantity, notes: item.notes });
//       const [balance] = await tx.select().from(inventoryBalances).where(and(
//         eq(inventoryBalances.materialId, materialId),
//         eq(inventoryBalances.warehouseId, input.warehouseId),
//       )).limit(1).for("update");
//       if (balance) {
//         await tx.update(inventoryBalances)
//           .set({ onHandQuantity: sql`${inventoryBalances.onHandQuantity} + ${item.quantity}` })
//           .where(eq(inventoryBalances.id, balance.id));
//       } else {
//         await tx.insert(inventoryBalances).values({
//           materialId, warehouseId: input.warehouseId,
//           openingQuantity: "0", onHandQuantity: quantity, reservedQuantity: "0",
//         });
//       }
//       await tx.insert(stockMovements).values({
//         materialId, warehouseId: input.warehouseId, partyId: balance?.partyId ?? null,
//         memoId, memoItemId: Number(line.insertId), movementType: "inbound",
//         quantityIn: quantity, quantityOut: "0", occurredAt: source.memoDate, createdBy: input.createdBy,
//       });
//     }
//     return { id: memoId };
//   });
// }


import { and, desc, eq, inArray, like, sql } from "drizzle-orm";
import { inventoryBalances, materials, memoItems, memoRemovedItems, memos, parties, stockMovements, warehouses } from "../drizzle/schema";
import { alias } from "drizzle-orm/mysql-core";
import { getDb, getNextMemoSerialNumber, legacyMemoClassification } from "./db";

export const SCRAP_WAREHOUSE = "مستودع المنسقات";

const requireDb = async () => {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db;
};

// كل مادة تدخل مستودع المنسقات تصبح مادة مستقلة ينتهي اسمها بكلمة «منسقة»
export async function toScrapMaterial(tx: any, materialId: number, newName?: string) {
  const [source] = await tx.select().from(materials).where(eq(materials.id, materialId)).limit(1);
  if (!source) throw new Error("المادة غير موجودة.");
  const base = (newName?.trim() || source.name).trim();
  const name = /منسق[ةه]?$/.test(base) ? base : `${base} منسقة`;
  const [existing] = await tx.select({ id: materials.id }).from(materials)
    .where(and(eq(materials.name, name), eq(materials.unit, source.unit))).limit(1);
  if (existing) return existing.id as number;
  const [result] = await tx.insert(materials).values({ code: source.code, name, unit: source.unit });
  return Number(result.insertId);
}

const itemsOf = (db: any, memoId: number) =>
  db.select({
    materialId: memoItems.materialId,
    quantity: memoItems.quantity,
    notes: memoItems.notes,
    name: materials.name,
    unit: materials.unit,
    code: materials.code,
  }).from(memoItems).innerJoin(materials, eq(memoItems.materialId, materials.id))
    .where(eq(memoItems.memoId, memoId));

// المواد المشالة المسجلة على محضر التركيب
export const removedItemsOf = (db: any, memoId: number) =>
  db.select({
    materialId: memoRemovedItems.materialId,
    quantity: memoRemovedItems.quantity,
    condition: memoRemovedItems.condition,
    name: materials.name,
  }).from(memoRemovedItems).innerJoin(materials, eq(memoRemovedItems.materialId, materials.id))
    .where(eq(memoRemovedItems.memoId, memoId));

export async function removedItems(memoId: number) {
  return removedItemsOf(await requireDb(), memoId);
}

// إذا سُجلت مواد مشالة فهي التي تُستورد، وإلا مواد المحضر
const importableItems = async (db: any, memoId: number) => {
  const removed = await removedItemsOf(db, memoId);
  return removed.length
    ? removed.map((item: any) => ({ ...item, notes: item.condition }))
    : itemsOf(db, memoId);
};

async function listByClass(type: "inbound" | "outbound", classification: string, warehouseId?: number) {
  const db = await requireDb();
  const sourceWarehouses = alias(warehouses, "sourceWarehouses");
  const rows = await db.select({
    id: memos.id, type: memos.type, notes: memos.notes, memoNumber: memos.memoNumber,
    memoDate: memos.memoDate, warehouseName: warehouses.name,
    partyName: parties.name, sourceWarehouseName: sourceWarehouses.name,
  }).from(memos).innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
    .leftJoin(parties, eq(memos.partyId, parties.id))
    .leftJoin(sourceWarehouses, eq(memos.destinationWarehouseId, sourceWarehouses.id))
    .where(and(
      eq(memos.type, type),
      eq(memos.status, "approved"),
      warehouseId ? eq(memos.warehouseId, warehouseId) : undefined,
      classification === "transfer" ? like(memos.notes, "%__memo_classification:transfer__%") : undefined,
    ))
    .orderBy(desc(memos.memoDate), desc(memos.id))
    .limit(500);
  return rows.filter(row => legacyMemoClassification(row.type, row.notes) === classification);
}

export const listReceipts = (warehouseId: number) => listByClass("inbound", "purchase", warehouseId);
export const receiptItems = async (memoId: number, warehouseId: number) => {
  const db = await requireDb();
  const [memo] = await db.select({
    partyId: memos.partyId,
    memoDate: memos.memoDate,
    folderNumber: memos.folderNumber,
    orderNumber: memos.orderNumber,
    orderDate: memos.orderDate,
    invoiceNumber: memos.invoiceNumber,
    invoiceDate: memos.invoiceDate,
    referenceNumber: memos.referenceNumber,
  }).from(memos)
    .where(and(eq(memos.id, memoId), eq(memos.warehouseId, warehouseId), eq(memos.type, "inbound"))).limit(1);
  if (!memo) throw new Error("مذكرة الاستلام غير موجودة في هذا المستودع.");
  return { header: memo, items: await itemsOf(db, memoId) };
};

async function isScrapWarehouse(db: any, warehouseId: number) {
  const [row] = await db.select({ name: warehouses.name }).from(warehouses)
    .where(eq(warehouses.id, warehouseId)).limit(1);
  return row?.name === SCRAP_WAREHOUSE;
}

export async function listInstallations(scrapWarehouseId: number) {
  const db = await requireDb();
  if (!(await isScrapWarehouse(db, scrapWarehouseId))) return { allowed: false, total: 0, rows: [] };
  const rows = await listByClass("outbound", "transfer");
  if (!rows.length) return { allowed: true, total: 0, rows: [] };
  const imported = await db.select({ id: memos.relatedMemoId }).from(memos).where(and(
    eq(memos.warehouseId, scrapWarehouseId),
    inArray(memos.relatedMemoId, rows.map(row => row.id)),
  ));
  const done = new Set(imported.map(row => row.id));
  const pending = rows.filter(row => !done.has(row.id));
  return {
    allowed: true,
    total: pending.length,
    rows: await Promise.all(pending.slice(0, 30)
      .map(async row => ({ ...row, items: await importableItems(db, row.id) }))),
  };
}

export async function importInstallation(input: {
  sourceMemoId: number;
  warehouseId: number;
  createdBy: number;
  items: { materialId: number; name: string; quantity: number; notes?: string }[];
}) {
  const db = await requireDb();
  return db.transaction(async tx => {
    if (!(await isScrapWarehouse(tx, input.warehouseId)))
      throw new Error(`الاستيراد من محضر التركيب يتم من «${SCRAP_WAREHOUSE}» فقط.`);
    const [source] = await tx.select().from(memos).where(eq(memos.id, input.sourceMemoId)).limit(1).for("update");
    if (!source || source.type !== "outbound" || source.status !== "approved" ||
        legacyMemoClassification(source.type, source.notes) !== "transfer")
      throw new Error("محضر التركيب غير موجود.");
    const [existing] = await tx.select({ id: memos.id }).from(memos)
      .where(and(eq(memos.relatedMemoId, source.id), eq(memos.warehouseId, input.warehouseId))).limit(1);
    if (existing) throw new Error("تم استيراد هذا المحضر مسبقًا.");

    const folderNumber = source.folderNumber?.trim() || String(new Date().getFullYear());
    const memoNumber = await getNextMemoSerialNumber("inbound", "return", folderNumber);
    const now = new Date();
    const [inserted] = await tx.insert(memos).values({
      type: "inbound", memoNumber, folderNumber, status: "approved",
      warehouseId: input.warehouseId, relatedMemoId: source.id,
      sourceMemoNumber: source.memoNumber, memoDate: source.memoDate,
      partyId: source.partyId,
      orderNumber: source.orderNumber, orderDate: source.orderDate,
      invoiceNumber: source.invoiceNumber, invoiceDate: source.invoiceDate,
      referenceNumber: source.referenceNumber,
      notes: "__memo_classification:return__ استيراد منسقات من محضر تركيب وتنسيق",
      createdBy: input.createdBy, reviewedBy: input.createdBy, reviewedAt: now,
      approvedBy: input.createdBy, approvedAt: now,
    });
    const memoId = Number(inserted.insertId);

    for (const item of input.items) {
      const materialId = await toScrapMaterial(tx, item.materialId, item.name);
      const quantity = String(item.quantity);
      const [line] = await tx.insert(memoItems).values({ memoId, materialId, quantity, notes: item.notes });
      const [balance] = await tx.select().from(inventoryBalances).where(and(
        eq(inventoryBalances.materialId, materialId),
        eq(inventoryBalances.warehouseId, input.warehouseId),
      )).limit(1).for("update");
      if (balance) {
        await tx.update(inventoryBalances)
          .set({ onHandQuantity: sql`${inventoryBalances.onHandQuantity} + ${item.quantity}` })
          .where(eq(inventoryBalances.id, balance.id));
      } else {
        await tx.insert(inventoryBalances).values({
          materialId, warehouseId: input.warehouseId,
          openingQuantity: "0", onHandQuantity: quantity, reservedQuantity: "0",
        });
      }
      await tx.insert(stockMovements).values({
        materialId, warehouseId: input.warehouseId, partyId: balance?.partyId ?? null,
        memoId, memoItemId: Number(line.insertId), movementType: "inbound",
        quantityIn: quantity, quantityOut: "0", occurredAt: source.memoDate, createdBy: input.createdBy,
      });
    }
    return { id: memoId };
  });
}
