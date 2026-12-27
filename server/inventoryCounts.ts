// // // // import { and, desc, eq, inArray } from "drizzle-orm";
// // // // import {
// // // //   inventoryBalances,
// // // //   inventoryCountItems,
// // // //   inventoryCounts,
// // // //   materials,
// // // //   stockMovements,
// // // //   warehouses,
// // // // } from "../drizzle/schema";
// // // // import { getDb } from "./db";

// // // // type CountItemInput = {
// // // //   materialId: number;
// // // //   actualQuantity: string;
// // // //   notes?: string;
// // // // };

// // // // function decimal(value: unknown) {
// // // //   return Number(value ?? 0);
// // // // }

// // // // function cleanQuantity(value: string) {
// // // //   const quantity = Number(value);
// // // //   if (!Number.isFinite(quantity) || quantity < 0) {
// // // //     throw new Error("كمية الجرد يجب أن تكون رقمًا يساوي صفرًا أو أكبر.");
// // // //   }
// // // //   return quantity.toFixed(3);
// // // // }

// // // // export async function listInventoryCountMaterials(warehouseId: number) {
// // // //   const db = await getDb();
// // // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // // //   const rows = await db
// // // //     .select({
// // // //       materialId: materials.id,
// // // //       code: materials.code,
// // // //       name: materials.name,
// // // //       unit: materials.unit,
// // // //       bookQuantity: inventoryBalances.onHandQuantity,
// // // //     })
// // // //     .from(materials)
// // // //     .leftJoin(
// // // //       inventoryBalances,
// // // //       and(
// // // //         eq(inventoryBalances.materialId, materials.id),
// // // //         eq(inventoryBalances.warehouseId, warehouseId),
// // // //       ),
// // // //     )
// // // //     .where(eq(materials.isActive, true))
// // // //     .orderBy(materials.code, materials.id);

// // // //   const grouped = new Map<number, {
// // // //     materialId: number;
// // // //     code: string;
// // // //     name: string;
// // // //     unit: string;
// // // //     bookQuantity: number;
// // // //   }>();

// // // //   for (const row of rows) {
// // // //     const current = grouped.get(row.materialId);
// // // //     if (current) {
// // // //       current.bookQuantity += decimal(row.bookQuantity);
// // // //     } else {
// // // //       grouped.set(row.materialId, {
// // // //         materialId: row.materialId,
// // // //         code: row.code,
// // // //         name: row.name,
// // // //         unit: row.unit,
// // // //         bookQuantity: decimal(row.bookQuantity),
// // // //       });
// // // //     }
// // // //   }

// // // //   return Array.from(grouped.values()).map(row => ({
// // // //     ...row,
// // // //     bookQuantity: row.bookQuantity.toFixed(3),
// // // //   }));
// // // // }

// // // // export async function listInventoryCounts(warehouseIds?: number[] | null) {
// // // //   const db = await getDb();
// // // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // // //   const where = warehouseIds === null || warehouseIds === undefined
// // // //     ? undefined
// // // //     : warehouseIds.length
// // // //       ? inArray(inventoryCounts.warehouseId, warehouseIds)
// // // //       : eq(inventoryCounts.id, -1);

// // // //   return db
// // // //     .select({
// // // //       id: inventoryCounts.id,
// // // //       warehouseId: inventoryCounts.warehouseId,
// // // //       warehouseName: warehouses.name,
// // // //       countDate: inventoryCounts.countDate,
// // // //       status: inventoryCounts.status,
// // // //       notes: inventoryCounts.notes,
// // // //       createdAt: inventoryCounts.createdAt,
// // // //     })
// // // //     .from(inventoryCounts)
// // // //     .leftJoin(warehouses, eq(inventoryCounts.warehouseId, warehouses.id))
// // // //     .where(where)
// // // //     .orderBy(desc(inventoryCounts.countDate), desc(inventoryCounts.id));
// // // // }

// // // // export async function createInventoryCount(input: {
// // // //   warehouseId: number;
// // // //   countDate: Date;
// // // //   notes?: string;
// // // //   createdBy: number;
// // // //   items: CountItemInput[];
// // // // }) {
// // // //   const db = await getDb();
// // // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // // //   if (!input.items.length) throw new Error("يجب إدخال مادة واحدة على الأقل.");

// // // //   const materialsAtCount = await listInventoryCountMaterials(input.warehouseId);
// // // //   const books = new Map(materialsAtCount.map(row => [row.materialId, Number(row.bookQuantity)]));
// // // //   const materialIds = new Set(materialsAtCount.map(row => row.materialId));

// // // //   for (const item of input.items) {
// // // //     if (!materialIds.has(item.materialId)) {
// // // //       throw new Error("توجد مادة غير فعالة أو غير موجودة في النظام.");
// // // //     }
// // // //     cleanQuantity(item.actualQuantity);
// // // //   }

// // // //   return db.transaction(async tx => {
// // // //     const [created] = await tx.insert(inventoryCounts).values({
// // // //       warehouseId: input.warehouseId,
// // // //       countDate: input.countDate,
// // // //       status: "draft",
// // // //       notes: input.notes?.trim() || null,
// // // //       createdBy: input.createdBy,
// // // //     });

// // // //     const countId = Number(created.insertId);
// // // //     await tx.insert(inventoryCountItems).values(
// // // //       input.items.map(item => {
// // // //         const actual = Number(cleanQuantity(item.actualQuantity));
// // // //         const book = books.get(item.materialId) ?? 0;
// // // //         return {
// // // //           countId,
// // // //           materialId: item.materialId,
// // // //           bookQuantity: book.toFixed(3),
// // // //           actualQuantity: actual.toFixed(3),
// // // //           differenceQuantity: (actual - book).toFixed(3),
// // // //           notes: item.notes?.trim() || null,
// // // //         };
// // // //       }),
// // // //     );

// // // //     return { id: countId, status: "draft" as const };
// // // //   });
// // // // }

// // // // export async function submitInventoryCount(countId: number, userId: number) {
// // // //   const db = await getDb();
// // // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // // //   const [count] = await db
// // // //     .select({ id: inventoryCounts.id, status: inventoryCounts.status, createdBy: inventoryCounts.createdBy })
// // // //     .from(inventoryCounts)
// // // //     .where(eq(inventoryCounts.id, countId))
// // // //     .limit(1);
// // // //   if (!count) throw new Error("محضر الجرد غير موجود.");
// // // //   if (count.createdBy !== userId) throw new Error("فقط منشئ محضر الجرد يستطيع إرساله للمراجعة.");
// // // //   if (count.status !== "draft" && count.status !== "rejected") {
// // // //     throw new Error("لا يمكن إرسال محضر الجرد بهذه الحالة.");
// // // //   }

// // // //   await db.update(inventoryCounts)
// // // //     .set({ status: "pending_review", reviewedBy: null, reviewedAt: null })
// // // //     .where(eq(inventoryCounts.id, countId));
// // // //   return { success: true as const };
// // // // }

// // // // export async function approveInventoryCount(countId: number, approvedBy: number) {
// // // //   const db = await getDb();
// // // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // // //   return db.transaction(async tx => {
// // // //     const [count] = await tx
// // // //       .select()
// // // //       .from(inventoryCounts)
// // // //       .where(eq(inventoryCounts.id, countId))
// // // //       .limit(1);
// // // //     if (!count) throw new Error("محضر الجرد غير موجود.");
// // // //     if (count.status !== "pending_review") {
// // // //       throw new Error("لا يمكن اعتماد محضر الجرد إلا بعد إرساله للمراجعة.");
// // // //     }

// // // //     const items = await tx
// // // //       .select()
// // // //       .from(inventoryCountItems)
// // // //       .where(eq(inventoryCountItems.countId, countId));
// // // //     if (!items.length) throw new Error("محضر الجرد فارغ.");

// // // //     for (const item of items) {
// // // //       const [balance] = await tx
// // // //         .select()
// // // //         .from(inventoryBalances)
// // // //         .where(and(
// // // //           eq(inventoryBalances.materialId, item.materialId),
// // // //           eq(inventoryBalances.warehouseId, count.warehouseId),
// // // //         ))
// // // //         .limit(1);

// // // //       const actual = decimal(item.actualQuantity);
// // // //       const current = decimal(balance?.onHandQuantity);
// // // //       const difference = actual - current;

// // // //       if (balance) {
// // // //         await tx.update(inventoryBalances)
// // // //           .set({ onHandQuantity: actual.toFixed(3) })
// // // //           .where(eq(inventoryBalances.id, balance.id));
// // // //       } else {
// // // //         await tx.insert(inventoryBalances).values({
// // // //           materialId: item.materialId,
// // // //           warehouseId: count.warehouseId,
// // // //           partyId: null,
// // // //           openingQuantity: "0.000",
// // // //           onHandQuantity: actual.toFixed(3),
// // // //           reservedQuantity: "0.000",
// // // //         });
// // // //       }

// // // //       if (Math.abs(difference) > 0.000001) {
// // // //         await tx.insert(stockMovements).values({
// // // //           materialId: item.materialId,
// // // //           warehouseId: count.warehouseId,
// // // //           partyId: null,
// // // //           memoId: null,
// // // //           memoItemId: null,
// // // //           movementType: "adjustment",
// // // //           quantityIn: difference > 0 ? difference.toFixed(3) : "0.000",
// // // //           quantityOut: difference < 0 ? Math.abs(difference).toFixed(3) : "0.000",
// // // //           occurredAt: count.countDate,
// // // //           createdBy: approvedBy,
// // // //         });
// // // //       }
// // // //     }

// // // //     await tx.update(inventoryCounts)
// // // //       .set({ status: "approved", approvedBy, approvedAt: new Date() })
// // // //       .where(eq(inventoryCounts.id, countId));

// // // //     return { success: true as const, countId };
// // // //   });
// // // // }

// // // import { and, desc, eq, inArray, like, or, sum } from "drizzle-orm";
// // // import {
// // //   inventoryBalances,
// // //   inventoryCountItems,
// // //   inventoryCounts,
// // //   materials,
// // //   stockMovements,
// // //   warehouses,
// // // } from "../drizzle/schema";
// // // import { getDb } from "./db";

// // // type CountItemInput = {
// // //   materialId: number;
// // //   actualQuantity: string;
// // //   notes?: string;
// // // };

// // // function decimal(value: unknown) {
// // //   return Number(value ?? 0);
// // // }

// // // function cleanQuantity(value: string) {
// // //   const quantity = Number(value);
// // //   if (!Number.isFinite(quantity) || quantity < 0) {
// // //     throw new Error("كمية الجرد يجب أن تكون رقمًا يساوي صفرًا أو أكبر.");
// // //   }
// // //   return quantity.toFixed(3);
// // // }

// // // export async function listInventoryCountMaterials(
// // //   warehouseId: number,
// // //   search?: string,
// // //   limit: number | null = 10
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // //   const term = search?.trim();
// // //   const query = db
// // //     .select({
// // //       materialId: materials.id,
// // //       code: materials.code,
// // //       name: materials.name,
// // //       unit: materials.unit,
// // //       bookQuantity: sum(inventoryBalances.onHandQuantity),
// // //     })
// // //     .from(materials)
// // //     .leftJoin(
// // //       inventoryBalances,
// // //       and(
// // //         eq(inventoryBalances.materialId, materials.id),
// // //         eq(inventoryBalances.warehouseId, warehouseId),
// // //       ),
// // //     )
// // //     .where(
// // //       term
// // //         ? and(
// // //             eq(materials.isActive, true),
// // //             or(
// // //               like(materials.code, `%${term}%`),
// // //               like(materials.name, `%${term}%`),
// // //               like(materials.barcode, `%${term}%`)
// // //             )
// // //           )
// // //         : eq(materials.isActive, true)
// // //     )
// // //     .groupBy(materials.id, materials.code, materials.name, materials.unit)
// // //     .orderBy(materials.code, materials.id);

// // //   const rows = limit === null ? await query : await query.limit(limit);
// // //   return rows.map(row => ({
// // //     ...row,
// // //     bookQuantity: decimal(row.bookQuantity).toFixed(3),
// // //   }));
// // // }

// // // export async function listInventoryCounts(warehouseIds?: number[] | null) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // //   const where = warehouseIds === null || warehouseIds === undefined
// // //     ? undefined
// // //     : warehouseIds.length
// // //       ? inArray(inventoryCounts.warehouseId, warehouseIds)
// // //       : eq(inventoryCounts.id, -1);

// // //   return db
// // //     .select({
// // //       id: inventoryCounts.id,
// // //       warehouseId: inventoryCounts.warehouseId,
// // //       warehouseName: warehouses.name,
// // //       countDate: inventoryCounts.countDate,
// // //       status: inventoryCounts.status,
// // //       notes: inventoryCounts.notes,
// // //       createdAt: inventoryCounts.createdAt,
// // //     })
// // //     .from(inventoryCounts)
// // //     .leftJoin(warehouses, eq(inventoryCounts.warehouseId, warehouses.id))
// // //     .where(where)
// // //     .orderBy(desc(inventoryCounts.countDate), desc(inventoryCounts.id));
// // // }

// // // export async function createInventoryCount(input: {
// // //   warehouseId: number;
// // //   countDate: Date;
// // //   notes?: string;
// // //   createdBy: number;
// // //   items: CountItemInput[];
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   if (!input.items.length) throw new Error("يجب إدخال مادة واحدة على الأقل.");

// // //   const materialsAtCount = await listInventoryCountMaterials(
// // //     input.warehouseId,
// // //     undefined,
// // //     null
// // //   );
// // //   const books = new Map(materialsAtCount.map(row => [row.materialId, Number(row.bookQuantity)]));
// // //   const materialIds = new Set(materialsAtCount.map(row => row.materialId));

// // //   for (const item of input.items) {
// // //     if (!materialIds.has(item.materialId)) {
// // //       throw new Error("توجد مادة غير فعالة أو غير موجودة في النظام.");
// // //     }
// // //     cleanQuantity(item.actualQuantity);
// // //   }

// // //   return db.transaction(async tx => {
// // //     const [created] = await tx.insert(inventoryCounts).values({
// // //       warehouseId: input.warehouseId,
// // //       countDate: input.countDate,
// // //       status: "draft",
// // //       notes: input.notes?.trim() || null,
// // //       createdBy: input.createdBy,
// // //     }).$returningId();

// // //     const countId = Number(created?.id);
// // //     if (!Number.isSafeInteger(countId) || countId <= 0) {
// // //       throw new Error("تعذر الحصول على رقم محضر الجرد بعد إنشائه.");
// // //     }
// // //     await tx.insert(inventoryCountItems).values(
// // //       input.items.map(item => {
// // //         const actual = Number(cleanQuantity(item.actualQuantity));
// // //         const book = books.get(item.materialId) ?? 0;
// // //         return {
// // //           countId,
// // //           materialId: item.materialId,
// // //           bookQuantity: book.toFixed(3),
// // //           actualQuantity: actual.toFixed(3),
// // //           differenceQuantity: (actual - book).toFixed(3),
// // //           notes: item.notes?.trim() || null,
// // //         };
// // //       }),
// // //     );

// // //     return { id: countId, status: "draft" as const };
// // //   });
// // // }

// // // export async function submitInventoryCount(countId: number, userId: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // //   const [count] = await db
// // //     .select({ id: inventoryCounts.id, status: inventoryCounts.status, createdBy: inventoryCounts.createdBy })
// // //     .from(inventoryCounts)
// // //     .where(eq(inventoryCounts.id, countId))
// // //     .limit(1);
// // //   if (!count) throw new Error("محضر الجرد غير موجود.");
// // //   if (count.createdBy !== userId) throw new Error("فقط منشئ محضر الجرد يستطيع إرساله للمراجعة.");
// // //   if (count.status !== "draft" && count.status !== "rejected") {
// // //     throw new Error("لا يمكن إرسال محضر الجرد بهذه الحالة.");
// // //   }

// // //   await db.update(inventoryCounts)
// // //     .set({ status: "pending_review", reviewedBy: null, reviewedAt: null })
// // //     .where(eq(inventoryCounts.id, countId));
// // //   return { success: true as const };
// // // }

// // // export async function approveInventoryCount(countId: number, approvedBy: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // //   return db.transaction(async tx => {
// // //     const [count] = await tx
// // //       .select()
// // //       .from(inventoryCounts)
// // //       .where(eq(inventoryCounts.id, countId))
// // //       .limit(1);
// // //     if (!count) throw new Error("محضر الجرد غير موجود.");
// // //     if (count.status !== "pending_review") {
// // //       throw new Error("لا يمكن اعتماد محضر الجرد إلا بعد إرساله للمراجعة.");
// // //     }

// // //     const items = await tx
// // //       .select()
// // //       .from(inventoryCountItems)
// // //       .where(eq(inventoryCountItems.countId, countId));
// // //     if (!items.length) throw new Error("محضر الجرد فارغ.");

// // //     for (const item of items) {
// // //       const [balance] = await tx
// // //         .select()
// // //         .from(inventoryBalances)
// // //         .where(and(
// // //           eq(inventoryBalances.materialId, item.materialId),
// // //           eq(inventoryBalances.warehouseId, count.warehouseId),
// // //         ))
// // //         .limit(1);

// // //       const actual = decimal(item.actualQuantity);
// // //       const current = decimal(balance?.onHandQuantity);
// // //       const difference = actual - current;

// // //       if (balance) {
// // //         await tx.update(inventoryBalances)
// // //           .set({ onHandQuantity: actual.toFixed(3) })
// // //           .where(eq(inventoryBalances.id, balance.id));
// // //       } else {
// // //         await tx.insert(inventoryBalances).values({
// // //           materialId: item.materialId,
// // //           warehouseId: count.warehouseId,
// // //           partyId: null,
// // //           openingQuantity: "0.000",
// // //           onHandQuantity: actual.toFixed(3),
// // //           reservedQuantity: "0.000",
// // //         });
// // //       }

// // //       if (Math.abs(difference) > 0.000001) {
// // //         await tx.insert(stockMovements).values({
// // //           materialId: item.materialId,
// // //           warehouseId: count.warehouseId,
// // //           partyId: null,
// // //           memoId: null,
// // //           memoItemId: null,
// // //           // الجرد ليس مذكرة تسوية؛ يظهر في بطاقة المادة كرصيد مدور.
// // //          movementType: "opening",
// // //           quantityIn: difference > 0 ? difference.toFixed(3) : "0.000",
// // //           quantityOut: difference < 0 ? Math.abs(difference).toFixed(3) : "0.000",
// // //           occurredAt: count.countDate,
// // //           createdBy: approvedBy,
// // //         });
// // //       }
// // //     }

// // //     await tx.update(inventoryCounts)
// // //       .set({ status: "approved", approvedBy, approvedAt: new Date() })
// // //       .where(eq(inventoryCounts.id, countId));

// // //     return { success: true as const, countId };
// // //   });
// // // }



// // // import { and, desc, eq, inArray } from "drizzle-orm";
// // // import {
// // //   inventoryBalances,
// // //   inventoryCountItems,
// // //   inventoryCounts,
// // //   materials,
// // //   stockMovements,
// // //   warehouses,
// // // } from "../drizzle/schema";
// // // import { getDb } from "./db";

// // // type CountItemInput = {
// // //   materialId: number;
// // //   actualQuantity: string;
// // //   notes?: string;
// // // };

// // // function decimal(value: unknown) {
// // //   return Number(value ?? 0);
// // // }

// // // function cleanQuantity(value: string) {
// // //   const quantity = Number(value);
// // //   if (!Number.isFinite(quantity) || quantity < 0) {
// // //     throw new Error("كمية الجرد يجب أن تكون رقمًا يساوي صفرًا أو أكبر.");
// // //   }
// // //   return quantity.toFixed(3);
// // // }

// // // export async function listInventoryCountMaterials(warehouseId: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // //   const rows = await db
// // //     .select({
// // //       materialId: materials.id,
// // //       code: materials.code,
// // //       name: materials.name,
// // //       unit: materials.unit,
// // //       bookQuantity: inventoryBalances.onHandQuantity,
// // //     })
// // //     .from(materials)
// // //     .leftJoin(
// // //       inventoryBalances,
// // //       and(
// // //         eq(inventoryBalances.materialId, materials.id),
// // //         eq(inventoryBalances.warehouseId, warehouseId),
// // //       ),
// // //     )
// // //     .where(eq(materials.isActive, true))
// // //     .orderBy(materials.code, materials.id);

// // //   const grouped = new Map<number, {
// // //     materialId: number;
// // //     code: string;
// // //     name: string;
// // //     unit: string;
// // //     bookQuantity: number;
// // //   }>();

// // //   for (const row of rows) {
// // //     const current = grouped.get(row.materialId);
// // //     if (current) {
// // //       current.bookQuantity += decimal(row.bookQuantity);
// // //     } else {
// // //       grouped.set(row.materialId, {
// // //         materialId: row.materialId,
// // //         code: row.code,
// // //         name: row.name,
// // //         unit: row.unit,
// // //         bookQuantity: decimal(row.bookQuantity),
// // //       });
// // //     }
// // //   }

// // //   return Array.from(grouped.values()).map(row => ({
// // //     ...row,
// // //     bookQuantity: row.bookQuantity.toFixed(3),
// // //   }));
// // // }

// // // export async function listInventoryCounts(warehouseIds?: number[] | null) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // //   const where = warehouseIds === null || warehouseIds === undefined
// // //     ? undefined
// // //     : warehouseIds.length
// // //       ? inArray(inventoryCounts.warehouseId, warehouseIds)
// // //       : eq(inventoryCounts.id, -1);

// // //   return db
// // //     .select({
// // //       id: inventoryCounts.id,
// // //       warehouseId: inventoryCounts.warehouseId,
// // //       warehouseName: warehouses.name,
// // //       countDate: inventoryCounts.countDate,
// // //       status: inventoryCounts.status,
// // //       notes: inventoryCounts.notes,
// // //       createdAt: inventoryCounts.createdAt,
// // //     })
// // //     .from(inventoryCounts)
// // //     .leftJoin(warehouses, eq(inventoryCounts.warehouseId, warehouses.id))
// // //     .where(where)
// // //     .orderBy(desc(inventoryCounts.countDate), desc(inventoryCounts.id));
// // // }

// // // export async function createInventoryCount(input: {
// // //   warehouseId: number;
// // //   countDate: Date;
// // //   notes?: string;
// // //   createdBy: number;
// // //   items: CountItemInput[];
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   if (!input.items.length) throw new Error("يجب إدخال مادة واحدة على الأقل.");

// // //   const materialsAtCount = await listInventoryCountMaterials(input.warehouseId);
// // //   const books = new Map(materialsAtCount.map(row => [row.materialId, Number(row.bookQuantity)]));
// // //   const materialIds = new Set(materialsAtCount.map(row => row.materialId));

// // //   for (const item of input.items) {
// // //     if (!materialIds.has(item.materialId)) {
// // //       throw new Error("توجد مادة غير فعالة أو غير موجودة في النظام.");
// // //     }
// // //     cleanQuantity(item.actualQuantity);
// // //   }

// // //   return db.transaction(async tx => {
// // //     const [created] = await tx.insert(inventoryCounts).values({
// // //       warehouseId: input.warehouseId,
// // //       countDate: input.countDate,
// // //       status: "draft",
// // //       notes: input.notes?.trim() || null,
// // //       createdBy: input.createdBy,
// // //     });

// // //     const countId = Number(created.insertId);
// // //     await tx.insert(inventoryCountItems).values(
// // //       input.items.map(item => {
// // //         const actual = Number(cleanQuantity(item.actualQuantity));
// // //         const book = books.get(item.materialId) ?? 0;
// // //         return {
// // //           countId,
// // //           materialId: item.materialId,
// // //           bookQuantity: book.toFixed(3),
// // //           actualQuantity: actual.toFixed(3),
// // //           differenceQuantity: (actual - book).toFixed(3),
// // //           notes: item.notes?.trim() || null,
// // //         };
// // //       }),
// // //     );

// // //     return { id: countId, status: "draft" as const };
// // //   });
// // // }

// // // export async function submitInventoryCount(countId: number, userId: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // //   const [count] = await db
// // //     .select({ id: inventoryCounts.id, status: inventoryCounts.status, createdBy: inventoryCounts.createdBy })
// // //     .from(inventoryCounts)
// // //     .where(eq(inventoryCounts.id, countId))
// // //     .limit(1);
// // //   if (!count) throw new Error("محضر الجرد غير موجود.");
// // //   if (count.createdBy !== userId) throw new Error("فقط منشئ محضر الجرد يستطيع إرساله للمراجعة.");
// // //   if (count.status !== "draft" && count.status !== "rejected") {
// // //     throw new Error("لا يمكن إرسال محضر الجرد بهذه الحالة.");
// // //   }

// // //   await db.update(inventoryCounts)
// // //     .set({ status: "pending_review", reviewedBy: null, reviewedAt: null })
// // //     .where(eq(inventoryCounts.id, countId));
// // //   return { success: true as const };
// // // }

// // // export async function approveInventoryCount(countId: number, approvedBy: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// // //   return db.transaction(async tx => {
// // //     const [count] = await tx
// // //       .select()
// // //       .from(inventoryCounts)
// // //       .where(eq(inventoryCounts.id, countId))
// // //       .limit(1);
// // //     if (!count) throw new Error("محضر الجرد غير موجود.");
// // //     if (count.status !== "pending_review") {
// // //       throw new Error("لا يمكن اعتماد محضر الجرد إلا بعد إرساله للمراجعة.");
// // //     }

// // //     const items = await tx
// // //       .select()
// // //       .from(inventoryCountItems)
// // //       .where(eq(inventoryCountItems.countId, countId));
// // //     if (!items.length) throw new Error("محضر الجرد فارغ.");

// // //     for (const item of items) {
// // //       const [balance] = await tx
// // //         .select()
// // //         .from(inventoryBalances)
// // //         .where(and(
// // //           eq(inventoryBalances.materialId, item.materialId),
// // //           eq(inventoryBalances.warehouseId, count.warehouseId),
// // //         ))
// // //         .limit(1);

// // //       const actual = decimal(item.actualQuantity);
// // //       const current = decimal(balance?.onHandQuantity);
// // //       const difference = actual - current;

// // //       if (balance) {
// // //         await tx.update(inventoryBalances)
// // //           .set({ onHandQuantity: actual.toFixed(3) })
// // //           .where(eq(inventoryBalances.id, balance.id));
// // //       } else {
// // //         await tx.insert(inventoryBalances).values({
// // //           materialId: item.materialId,
// // //           warehouseId: count.warehouseId,
// // //           partyId: null,
// // //           openingQuantity: "0.000",
// // //           onHandQuantity: actual.toFixed(3),
// // //           reservedQuantity: "0.000",
// // //         });
// // //       }

// // //       if (Math.abs(difference) > 0.000001) {
// // //         await tx.insert(stockMovements).values({
// // //           materialId: item.materialId,
// // //           warehouseId: count.warehouseId,
// // //           partyId: null,
// // //           memoId: null,
// // //           memoItemId: null,
// // //           movementType: "adjustment",
// // //           quantityIn: difference > 0 ? difference.toFixed(3) : "0.000",
// // //           quantityOut: difference < 0 ? Math.abs(difference).toFixed(3) : "0.000",
// // //           occurredAt: count.countDate,
// // //           createdBy: approvedBy,
// // //         });
// // //       }
// // //     }

// // //     await tx.update(inventoryCounts)
// // //       .set({ status: "approved", approvedBy, approvedAt: new Date() })
// // //       .where(eq(inventoryCounts.id, countId));

// // //     return { success: true as const, countId };
// // //   });
// // // }

// // import { and, desc, eq, inArray, like, or, sql, sum } from "drizzle-orm";
// // import { randomUUID } from "node:crypto";
// // import {
// //   inventoryBalances,
// //   inventoryCountItems,
// //   inventoryCounts,
// //   materials,
// //   stockMovements,
// //   warehouses,
// // } from "../drizzle/schema";
// // import { getDb } from "./db";

// // type CountItemInput = {
// //   materialId: number;
// //   actualQuantity: string;
// //   notes?: string;
// // };

// // function decimal(value: unknown) {
// //   return Number(value ?? 0);
// // }

// // function cleanQuantity(value: string) {
// //   const quantity = Number(value);
// //   if (!Number.isFinite(quantity) || quantity < 0) {
// //     throw new Error("كمية الجرد يجب أن تكون رقمًا يساوي صفرًا أو أكبر.");
// //   }
// //   return quantity.toFixed(3);
// // }

// // export async function listInventoryCountMaterials(
// //   warehouseId: number,
// //   search?: string,
// //   limit: number | null = 10
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// //   const term = search?.trim();
// //   const query = db
// //     .select({
// //       materialId: materials.id,
// //       code: materials.code,
// //       name: materials.name,
// //       unit: materials.unit,
// //       bookQuantity: sum(inventoryBalances.onHandQuantity),
// //     })
// //     .from(materials)
// //     .leftJoin(
// //       inventoryBalances,
// //       and(
// //         eq(inventoryBalances.materialId, materials.id),
// //         eq(inventoryBalances.warehouseId, warehouseId),
// //       ),
// //     )
// //     .where(
// //       term
// //         ? and(
// //             eq(materials.isActive, true),
// //             or(
// //               like(materials.code, `%${term}%`),
// //               like(materials.name, `%${term}%`),
// //               like(materials.barcode, `%${term}%`)
// //             )
// //           )
// //         : eq(materials.isActive, true)
// //     )
// //     .groupBy(materials.id, materials.code, materials.name, materials.unit)
// //     .orderBy(materials.code, materials.id);

// //   const rows = limit === null ? await query : await query.limit(limit);
// //   return rows.map(row => ({
// //     ...row,
// //     bookQuantity: decimal(row.bookQuantity).toFixed(3),
// //   }));
// // }

// // export async function listInventoryCounts(warehouseIds?: number[] | null) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// //   const where = warehouseIds === null || warehouseIds === undefined
// //     ? undefined
// //     : warehouseIds.length
// //       ? inArray(inventoryCounts.warehouseId, warehouseIds)
// //       : eq(inventoryCounts.id, -1);

// //   return db
// //     .select({
// //       id: inventoryCounts.id,
// //       warehouseId: inventoryCounts.warehouseId,
// //       warehouseName: warehouses.name,
// //       countDate: inventoryCounts.countDate,
// //       status: inventoryCounts.status,
// //       notes: inventoryCounts.notes,
// //       createdAt: inventoryCounts.createdAt,
// //     })
// //     .from(inventoryCounts)
// //     .leftJoin(warehouses, eq(inventoryCounts.warehouseId, warehouses.id))
// //     .where(where)
// //     .orderBy(desc(inventoryCounts.countDate), desc(inventoryCounts.id));
// // }

// // export async function createInventoryCount(input: {
// //   warehouseId: number;
// //   countDate: Date;
// //   notes?: string;
// //   createdBy: number;
// //   items: CountItemInput[];
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   if (!input.items.length) throw new Error("يجب إدخال مادة واحدة على الأقل.");

// //   const materialsAtCount = await listInventoryCountMaterials(
// //     input.warehouseId,
// //     undefined,
// //     null
// //   );
// //   const books = new Map(materialsAtCount.map(row => [row.materialId, Number(row.bookQuantity)]));
// //   const materialIds = new Set(materialsAtCount.map(row => row.materialId));

// //   for (const item of input.items) {
// //     if (!materialIds.has(item.materialId)) {
// //       throw new Error("توجد مادة غير فعالة أو غير موجودة في النظام.");
// //     }
// //     cleanQuantity(item.actualQuantity);
// //   }

// //   return db.transaction(async tx => {
// //     const createMarker = `__inventory_count_create__${randomUUID()}`;
// //     const [created] = await tx.insert(inventoryCounts).values({
// //       warehouseId: input.warehouseId,
// //       countDate: input.countDate,
// //       status: "draft",
// //       notes: createMarker,
// //       createdBy: input.createdBy,
// //     }).$returningId();

// //     let countId = Number(created?.id);
// //     if (!Number.isSafeInteger(countId) || countId <= 0) {
// //       // MySQL's LAST_INSERT_ID is connection-scoped; inside this transaction
// //       // it reliably recovers the id even when the driver's returning mapper
// //       // yields an empty array.
// //       const [insertResult] = await tx
// //         .select({ id: sql<number>`LAST_INSERT_ID()` })
// //         .from(inventoryCounts)
// //         .limit(1);
// //       countId = Number(insertResult?.id);
// //     }
// //     if (!Number.isSafeInteger(countId) || countId <= 0) {
// //       const [createdRow] = await tx
// //         .select({ id: inventoryCounts.id })
// //         .from(inventoryCounts)
// //         .where(and(
// //           eq(inventoryCounts.notes, createMarker),
// //           eq(inventoryCounts.createdBy, input.createdBy),
// //           eq(inventoryCounts.warehouseId, input.warehouseId),
// //         ))
// //         .orderBy(desc(inventoryCounts.id))
// //         .limit(1);
// //       countId = Number(createdRow?.id);
// //     }
// //     if (!Number.isSafeInteger(countId) || countId <= 0) {
// //       throw new Error("تعذر قراءة رقم محضر الجرد من قاعدة البيانات. تحقق أن inventoryCounts.id مفتاح AUTO_INCREMENT وأن خادم التطبيق أعيد تشغيله.");
// //     }
// //     await tx.update(inventoryCounts)
// //       .set({ notes: input.notes?.trim() || null })
// //       .where(eq(inventoryCounts.id, countId));
// //     await tx.insert(inventoryCountItems).values(
// //       input.items.map(item => {
// //         const actual = Number(cleanQuantity(item.actualQuantity));
// //         const book = books.get(item.materialId) ?? 0;
// //         return {
// //           countId,
// //           materialId: item.materialId,
// //           bookQuantity: book.toFixed(3),
// //           actualQuantity: actual.toFixed(3),
// //           differenceQuantity: (actual - book).toFixed(3),
// //           notes: item.notes?.trim() || null,
// //         };
// //       }),
// //     );

// //     return { id: countId, status: "draft" as const };
// //   });
// // }

// // export async function submitInventoryCount(countId: number, userId: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// //   const [count] = await db
// //     .select({ id: inventoryCounts.id, status: inventoryCounts.status, createdBy: inventoryCounts.createdBy })
// //     .from(inventoryCounts)
// //     .where(eq(inventoryCounts.id, countId))
// //     .limit(1);
// //   if (!count) throw new Error("محضر الجرد غير موجود.");
// //   if (count.createdBy !== userId) throw new Error("فقط منشئ محضر الجرد يستطيع إرساله للمراجعة.");
// //   if (count.status !== "draft" && count.status !== "rejected") {
// //     throw new Error("لا يمكن إرسال محضر الجرد بهذه الحالة.");
// //   }

// //   await db.update(inventoryCounts)
// //     .set({ status: "pending_review", reviewedBy: null, reviewedAt: null })
// //     .where(eq(inventoryCounts.id, countId));
// //   return { success: true as const };
// // }

// // export async function approveInventoryCount(countId: number, approvedBy: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

// //   return db.transaction(async tx => {
// //     const [count] = await tx
// //       .select()
// //       .from(inventoryCounts)
// //       .where(eq(inventoryCounts.id, countId))
// //       .limit(1);
// //     if (!count) throw new Error("محضر الجرد غير موجود.");
// //     if (count.status !== "pending_review") {
// //       throw new Error("لا يمكن اعتماد محضر الجرد إلا بعد إرساله للمراجعة.");
// //     }

// //     const items = await tx
// //       .select()
// //       .from(inventoryCountItems)
// //       .where(eq(inventoryCountItems.countId, countId));
// //     if (!items.length) throw new Error("محضر الجرد فارغ.");

// //     for (const item of items) {
// //       const [balance] = await tx
// //         .select()
// //         .from(inventoryBalances)
// //         .where(and(
// //           eq(inventoryBalances.materialId, item.materialId),
// //           eq(inventoryBalances.warehouseId, count.warehouseId),
// //         ))
// //         .limit(1);

// //       const actual = decimal(item.actualQuantity);
// //       const current = decimal(balance?.onHandQuantity);
// //       const difference = actual - current;

// //       if (balance) {
// //         await tx.update(inventoryBalances)
// //           .set({ onHandQuantity: actual.toFixed(3) })
// //           .where(eq(inventoryBalances.id, balance.id));
// //       } else {
// //         await tx.insert(inventoryBalances).values({
// //           materialId: item.materialId,
// //           warehouseId: count.warehouseId,
// //           partyId: null,
// //           openingQuantity: "0.000",
// //           onHandQuantity: actual.toFixed(3),
// //           reservedQuantity: "0.000",
// //         });
// //       }

// //       if (Math.abs(difference) > 0.000001) {
// //         await tx.insert(stockMovements).values({
// //           materialId: item.materialId,
// //           warehouseId: count.warehouseId,
// //           partyId: null,
// //           memoId: null,
// //           memoItemId: null,
// //           // الجرد ليس مذكرة تسوية؛ يظهر في بطاقة المادة كرصيد مدور.
// //          movementType: "opening",
// //           quantityIn: difference > 0 ? difference.toFixed(3) : "0.000",
// //           quantityOut: difference < 0 ? Math.abs(difference).toFixed(3) : "0.000",
// //           occurredAt: count.countDate,
// //           createdBy: approvedBy,
// //         });
// //       }
// //     }

// //     await tx.update(inventoryCounts)
// //       .set({ status: "approved", approvedBy, approvedAt: new Date() })
// //       .where(eq(inventoryCounts.id, countId));

// //     return { success: true as const, countId };
// //   });
// // }






// import { and, desc, eq, inArray, like, or, sum } from "drizzle-orm";
// import {
//   inventoryBalances,
//   inventoryCountItems,
//   inventoryCounts,
//   materials,
//   stockMovements,
//   warehouses,
// } from "../drizzle/schema";
// import { getDb } from "./db";

// type CountItemInput = {
//   materialId: number;
//   actualQuantity: string;
//   notes?: string;
// };

// function decimal(value: unknown) {
//   return Number(value ?? 0);
// }

// function cleanQuantity(value: string) {
//   const quantity = Number(value);
//   if (!Number.isFinite(quantity) || quantity < 0) {
//     throw new Error("كمية الجرد يجب أن تكون رقمًا يساوي صفرًا أو أكبر.");
//   }
//   return quantity.toFixed(3);
// }

// export async function listInventoryCountMaterials(
//   warehouseId: number,
//   search?: string,
//   limit: number | null = 10
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

//   const term = search?.trim();
//   const query = db
//     .select({
//       materialId: materials.id,
//       code: materials.code,
//       name: materials.name,
//       unit: materials.unit,
//       bookQuantity: sum(inventoryBalances.onHandQuantity),
//     })
//     .from(materials)
//     .leftJoin(
//       inventoryBalances,
//       and(
//         eq(inventoryBalances.materialId, materials.id),
//         eq(inventoryBalances.warehouseId, warehouseId),
//       ),
//     )
//     .where(
//       term
//         ? and(
//             eq(materials.isActive, true),
//             or(
//               like(materials.code, `%${term}%`),
//               like(materials.name, `%${term}%`),
//               like(materials.barcode, `%${term}%`)
//             )
//           )
//         : eq(materials.isActive, true)
//     )
//     .groupBy(materials.id, materials.code, materials.name, materials.unit)
//     .orderBy(materials.code, materials.id);

//   const rows = limit === null ? await query : await query.limit(limit);
//   return rows.map(row => ({
//     ...row,
//     bookQuantity: decimal(row.bookQuantity).toFixed(3),
//   }));
// }

// export async function listInventoryCounts(warehouseIds?: number[] | null) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

//   const where = warehouseIds === null || warehouseIds === undefined
//     ? undefined
//     : warehouseIds.length
//       ? inArray(inventoryCounts.warehouseId, warehouseIds)
//       : eq(inventoryCounts.id, -1);

//   return db
//     .select({
//       id: inventoryCounts.id,
//       warehouseId: inventoryCounts.warehouseId,
//       warehouseName: warehouses.name,
//       countDate: inventoryCounts.countDate,
//       status: inventoryCounts.status,
//       notes: inventoryCounts.notes,
//       createdAt: inventoryCounts.createdAt,
//     })
//     .from(inventoryCounts)
//     .leftJoin(warehouses, eq(inventoryCounts.warehouseId, warehouses.id))
//     .where(where)
//     .orderBy(desc(inventoryCounts.countDate), desc(inventoryCounts.id));
// }

// export async function createInventoryCount(input: {
//   warehouseId: number;
//   countDate: Date;
//   notes?: string;
//   createdBy: number;
//   items: CountItemInput[];
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (!input.items.length) throw new Error("يجب إدخال مادة واحدة على الأقل.");

//   const materialsAtCount = await listInventoryCountMaterials(
//     input.warehouseId,
//     undefined,
//     null
//   );
//   const books = new Map(materialsAtCount.map(row => [row.materialId, Number(row.bookQuantity)]));
//   const materialIds = new Set(materialsAtCount.map(row => row.materialId));

//   for (const item of input.items) {
//     if (!materialIds.has(item.materialId)) {
//       throw new Error("توجد مادة غير فعالة أو غير موجودة في النظام.");
//     }
//     cleanQuantity(item.actualQuantity);
//   }

//   return db.transaction(async tx => {
//     // mysql2 يعيد المعرف التلقائي عبر insertId؛ استخدام $returningId هنا
//     // يؤدي إلى فشل mutation على MySQL قبل إنشاء بنود المحضر.
//     const [created] = await tx.insert(inventoryCounts).values({
//       warehouseId: input.warehouseId,
//       countDate: input.countDate,
//       status: "draft",
//       notes: input.notes?.trim() || null,
//       createdBy: input.createdBy,
//     });

//     const countId = Number(created?.insertId);
//     if (!Number.isSafeInteger(countId) || countId <= 0) {
//       throw new Error("تعذر الحصول على رقم محضر الجرد بعد إنشائه.");
//     }
//     await tx.insert(inventoryCountItems).values(
//       input.items.map(item => {
//         const actual = Number(cleanQuantity(item.actualQuantity));
//         const book = books.get(item.materialId) ?? 0;
//         return {
//           countId,
//           materialId: item.materialId,
//           bookQuantity: book.toFixed(3),
//           actualQuantity: actual.toFixed(3),
//           differenceQuantity: (actual - book).toFixed(3),
//           notes: item.notes?.trim() || null,
//         };
//       }),
//     );

//     return { id: countId, status: "draft" as const };
//   });
// }

// export async function submitInventoryCount(countId: number, userId: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

//   const [count] = await db
//     .select({ id: inventoryCounts.id, status: inventoryCounts.status, createdBy: inventoryCounts.createdBy })
//     .from(inventoryCounts)
//     .where(eq(inventoryCounts.id, countId))
//     .limit(1);
//   if (!count) throw new Error("محضر الجرد غير موجود.");
//   if (count.createdBy !== userId) throw new Error("فقط منشئ محضر الجرد يستطيع إرساله للمراجعة.");
//   if (count.status !== "draft" && count.status !== "rejected") {
//     throw new Error("لا يمكن إرسال محضر الجرد بهذه الحالة.");
//   }

//   await db.update(inventoryCounts)
//     .set({ status: "pending_review", reviewedBy: null, reviewedAt: null })
//     .where(eq(inventoryCounts.id, countId));
//   return { success: true as const };
// }

// export async function approveInventoryCount(countId: number, approvedBy: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

//   return db.transaction(async tx => {
//     const [count] = await tx
//       .select()
//       .from(inventoryCounts)
//       .where(eq(inventoryCounts.id, countId))
//       .limit(1);
//     if (!count) throw new Error("محضر الجرد غير موجود.");
//     if (count.status !== "pending_review") {
//       throw new Error("لا يمكن اعتماد محضر الجرد إلا بعد إرساله للمراجعة.");
//     }

//     const items = await tx
//       .select()
//       .from(inventoryCountItems)
//       .where(eq(inventoryCountItems.countId, countId));
//     if (!items.length) throw new Error("محضر الجرد فارغ.");

//     for (const item of items) {
//       const [balance] = await tx
//         .select()
//         .from(inventoryBalances)
//         .where(and(
//           eq(inventoryBalances.materialId, item.materialId),
//           eq(inventoryBalances.warehouseId, count.warehouseId),
//         ))
//         .limit(1);

//       const actual = decimal(item.actualQuantity);
//       const current = decimal(balance?.onHandQuantity);
//       const difference = actual - current;

//       if (balance) {
//         await tx.update(inventoryBalances)
//           .set({ onHandQuantity: actual.toFixed(3) })
//           .where(eq(inventoryBalances.id, balance.id));
//       } else {
//         await tx.insert(inventoryBalances).values({
//           materialId: item.materialId,
//           warehouseId: count.warehouseId,
//           partyId: null,
//           openingQuantity: "0.000",
//           onHandQuantity: actual.toFixed(3),
//           reservedQuantity: "0.000",
//         });
//       }

//       if (Math.abs(difference) > 0.000001) {
//         await tx.insert(stockMovements).values({
//           materialId: item.materialId,
//           warehouseId: count.warehouseId,
//           partyId: null,
//           memoId: null,
//           memoItemId: null,
//           // الجرد ليس مذكرة تسوية؛ يظهر في بطاقة المادة كرصيد مدور.
//          movementType: "opening",
//           quantityIn: difference > 0 ? difference.toFixed(3) : "0.000",
//           quantityOut: difference < 0 ? Math.abs(difference).toFixed(3) : "0.000",
//           occurredAt: count.countDate,
//           createdBy: approvedBy,
//         });
//       }
//     }

//     await tx.update(inventoryCounts)
//       .set({ status: "approved", approvedBy, approvedAt: new Date() })
//       .where(eq(inventoryCounts.id, countId));

//     return { success: true as const, countId };
//   });
// }






import { and, desc, eq, inArray, like, or, sum } from "drizzle-orm";
import {
  inventoryBalances,
  inventoryCountItems,
  inventoryCounts,
  materials,
  stockMovements,
  warehouses,
} from "../drizzle/schema";
import { getDb } from "./db";

type CountItemInput = {
  materialId: number;
  actualQuantity: string;
  notes?: string;
};

function decimal(value: unknown) {
  return Number(value ?? 0);
}

function cleanQuantity(value: string) {
  const quantity = Number(value);
  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new Error("كمية الجرد يجب أن تكون رقمًا يساوي صفرًا أو أكبر.");
  }
  return quantity.toFixed(3);
}

export async function listInventoryCountMaterials(
  warehouseId: number,
  search?: string,
  limit: number | null = 10
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  const term = search?.trim();
  const query = db
    .select({
      materialId: materials.id,
      code: materials.code,
      name: materials.name,
      unit: materials.unit,
      bookQuantity: sum(inventoryBalances.onHandQuantity),
    })
    .from(materials)
    .leftJoin(
      inventoryBalances,
      and(
        eq(inventoryBalances.materialId, materials.id),
        eq(inventoryBalances.warehouseId, warehouseId),
      ),
    )
    .where(
      term
        ? and(
            eq(materials.isActive, true),
            or(
              like(materials.code, `%${term}%`),
              like(materials.name, `%${term}%`),
              like(materials.barcode, `%${term}%`)
            )
          )
        : eq(materials.isActive, true)
    )
    .groupBy(materials.id, materials.code, materials.name, materials.unit)
    .orderBy(materials.code, materials.id);

  const rows = limit === null ? await query : await query.limit(limit);
  return rows.map(row => ({
    ...row,
    bookQuantity: decimal(row.bookQuantity).toFixed(3),
  }));
}

export async function listInventoryCounts(warehouseIds?: number[] | null) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  const where = warehouseIds === null || warehouseIds === undefined
    ? undefined
    : warehouseIds.length
      ? inArray(inventoryCounts.warehouseId, warehouseIds)
      : eq(inventoryCounts.id, -1);

  return db
    .select({
      id: inventoryCounts.id,
      warehouseId: inventoryCounts.warehouseId,
      warehouseName: warehouses.name,
      countDate: inventoryCounts.countDate,
      status: inventoryCounts.status,
      notes: inventoryCounts.notes,
      createdAt: inventoryCounts.createdAt,
    })
    .from(inventoryCounts)
    .leftJoin(warehouses, eq(inventoryCounts.warehouseId, warehouses.id))
    .where(where)
    .orderBy(desc(inventoryCounts.countDate), desc(inventoryCounts.id));
}

export async function createInventoryCount(input: {
  warehouseId: number;
  countDate: Date;
  notes?: string;
  createdBy: number;
  items: CountItemInput[];
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  if (!input.items.length) throw new Error("يجب إدخال مادة واحدة على الأقل.");

  const materialsAtCount = await listInventoryCountMaterials(
    input.warehouseId,
    undefined,
    null
  );
  const books = new Map(materialsAtCount.map(row => [row.materialId, Number(row.bookQuantity)]));
  const materialIds = new Set(materialsAtCount.map(row => row.materialId));

  for (const item of input.items) {
    if (!materialIds.has(item.materialId)) {
      throw new Error("توجد مادة غير فعالة أو غير موجودة في النظام.");
    }
    cleanQuantity(item.actualQuantity);
  }

  return db.transaction(async tx => {
    // mysql2 يعيد المعرف التلقائي عبر insertId؛ استخدام $returningId هنا
    // يؤدي إلى فشل mutation على MySQL قبل إنشاء بنود المحضر.
    const [created] = await tx.insert(inventoryCounts).values({
      warehouseId: input.warehouseId,
      countDate: input.countDate,
      status: "draft",
      notes: input.notes?.trim() || null,
      createdBy: input.createdBy,
    });

    const countId = Number(created?.insertId);
    if (!Number.isSafeInteger(countId) || countId <= 0) {
      throw new Error("تعذر الحصول على رقم محضر الجرد بعد إنشائه.");
    }
    await tx.insert(inventoryCountItems).values(
      input.items.map(item => {
        const actual = Number(cleanQuantity(item.actualQuantity));
        const book = books.get(item.materialId) ?? 0;
        return {
          countId,
          materialId: item.materialId,
          bookQuantity: book.toFixed(3),
          actualQuantity: actual.toFixed(3),
          differenceQuantity: (actual - book).toFixed(3),
          notes: item.notes?.trim() || null,
        };
      }),
    );

    return { id: countId, status: "draft" as const };
  });
}

export async function saveInventoryCountDirectly(input: {
  warehouseId: number;
  countDate: Date;
  createdBy: number;
  items: CountItemInput[];
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  if (!input.items.length) throw new Error("يجب إدخال مادة واحدة على الأقل.");

  const materialsAtCount = await listInventoryCountMaterials(
    input.warehouseId,
    undefined,
    null
  );
  const materialIds = new Set(materialsAtCount.map(row => row.materialId));
  for (const item of input.items) {
    if (!materialIds.has(item.materialId)) {
      throw new Error("توجد مادة غير فعالة أو غير موجودة في النظام.");
    }
    cleanQuantity(item.actualQuantity);
  }

  return db.transaction(async tx => {
    const approvedAt = new Date();
    const [created] = await tx.insert(inventoryCounts).values({
      warehouseId: input.warehouseId,
      countDate: input.countDate,
      status: "approved",
      createdBy: input.createdBy,
      approvedBy: input.createdBy,
      approvedAt,
    });
    const countId = Number(created?.insertId);
    if (!Number.isSafeInteger(countId) || countId <= 0) {
      throw new Error("تعذر الحصول على رقم محضر الجرد بعد إنشائه.");
    }

    for (const item of input.items) {
      const [balance] = await tx
        .select()
        .from(inventoryBalances)
        .where(and(
          eq(inventoryBalances.materialId, item.materialId),
          eq(inventoryBalances.warehouseId, input.warehouseId),
        ))
        .limit(1);
      const book = decimal(balance?.onHandQuantity);
      const actual = Number(cleanQuantity(item.actualQuantity));
      const difference = actual - book;

      await tx.insert(inventoryCountItems).values({
        countId,
        materialId: item.materialId,
        bookQuantity: book.toFixed(3),
        actualQuantity: actual.toFixed(3),
        differenceQuantity: difference.toFixed(3),
        notes: item.notes?.trim() || null,
      });

      if (balance) {
        await tx.update(inventoryBalances)
          .set({ onHandQuantity: actual.toFixed(3) })
          .where(eq(inventoryBalances.id, balance.id));
      } else {
        await tx.insert(inventoryBalances).values({
          materialId: item.materialId,
          warehouseId: input.warehouseId,
          partyId: null,
          openingQuantity: "0.000",
          onHandQuantity: actual.toFixed(3),
          reservedQuantity: "0.000",
        });
      }

      if (Math.abs(difference) > 0.000001) {
        await tx.insert(stockMovements).values({
          materialId: item.materialId,
          warehouseId: input.warehouseId,
          partyId: null,
          memoId: null,
          memoItemId: null,
          movementType: "opening",
          quantityIn: difference > 0 ? difference.toFixed(3) : "0.000",
          quantityOut: difference < 0 ? Math.abs(difference).toFixed(3) : "0.000",
          occurredAt: input.countDate,
          createdBy: input.createdBy,
        });
      }
    }

    return { id: countId, status: "approved" as const };
  });
}

export async function submitInventoryCount(countId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  const [count] = await db
    .select({ id: inventoryCounts.id, status: inventoryCounts.status, createdBy: inventoryCounts.createdBy })
    .from(inventoryCounts)
    .where(eq(inventoryCounts.id, countId))
    .limit(1);
  if (!count) throw new Error("محضر الجرد غير موجود.");
  if (count.createdBy !== userId) throw new Error("فقط منشئ محضر الجرد يستطيع إرساله للمراجعة.");
  if (count.status !== "draft" && count.status !== "rejected") {
    throw new Error("لا يمكن إرسال محضر الجرد بهذه الحالة.");
  }

  await db.update(inventoryCounts)
    .set({ status: "pending_review", reviewedBy: null, reviewedAt: null })
    .where(eq(inventoryCounts.id, countId));
  return { success: true as const };
}

export async function approveInventoryCount(countId: number, approvedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  return db.transaction(async tx => {
    const [count] = await tx
      .select()
      .from(inventoryCounts)
      .where(eq(inventoryCounts.id, countId))
      .limit(1);
    if (!count) throw new Error("محضر الجرد غير موجود.");
    if (count.status !== "pending_review") {
      throw new Error("لا يمكن اعتماد محضر الجرد إلا بعد إرساله للمراجعة.");
    }

    const items = await tx
      .select()
      .from(inventoryCountItems)
      .where(eq(inventoryCountItems.countId, countId));
    if (!items.length) throw new Error("محضر الجرد فارغ.");

    for (const item of items) {
      const [balance] = await tx
        .select()
        .from(inventoryBalances)
        .where(and(
          eq(inventoryBalances.materialId, item.materialId),
          eq(inventoryBalances.warehouseId, count.warehouseId),
        ))
        .limit(1);

      const actual = decimal(item.actualQuantity);
      const current = decimal(balance?.onHandQuantity);
      const difference = actual - current;

      if (balance) {
        await tx.update(inventoryBalances)
          .set({ onHandQuantity: actual.toFixed(3) })
          .where(eq(inventoryBalances.id, balance.id));
      } else {
        await tx.insert(inventoryBalances).values({
          materialId: item.materialId,
          warehouseId: count.warehouseId,
          partyId: null,
          openingQuantity: "0.000",
          onHandQuantity: actual.toFixed(3),
          reservedQuantity: "0.000",
        });
      }

      if (Math.abs(difference) > 0.000001) {
        await tx.insert(stockMovements).values({
          materialId: item.materialId,
          warehouseId: count.warehouseId,
          partyId: null,
          memoId: null,
          memoItemId: null,
          // الجرد ليس مذكرة تسوية؛ يظهر في بطاقة المادة كرصيد مدور.
         movementType: "opening",
          quantityIn: difference > 0 ? difference.toFixed(3) : "0.000",
          quantityOut: difference < 0 ? Math.abs(difference).toFixed(3) : "0.000",
          occurredAt: count.countDate,
          createdBy: approvedBy,
        });
      }
    }

    await tx.update(inventoryCounts)
      .set({ status: "approved", approvedBy, approvedAt: new Date() })
      .where(eq(inventoryCounts.id, countId));

    return { success: true as const, countId };
  });
}
