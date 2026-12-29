import { and, desc, eq, inArray, sql } from "drizzle-orm";
import {
  inventoryBalances,
  materials,
  memoItems,
  memos,
  parties,
  stockMovements,
  warehouses,
} from "../drizzle/schema";
import { getDb, getNextMemoSerialNumber } from "./db";
import { SCRAP_WAREHOUSE, toScrapMaterial } from "./memoImports";

const normalizeName = (value: string | null | undefined) =>
  String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase("ar");

export async function listIncomingTransferCandidates(targetWarehouseId: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  const [targetWarehouse] = await db
    .select({ id: warehouses.id, name: warehouses.name })
    .from(warehouses)
    .where(eq(warehouses.id, targetWarehouseId))
    .limit(1);
  if (!targetWarehouse) throw new Error("المستودع الحالي غير موجود.");

  const outboundRows = await db
    .select({
      id: memos.id,
      memoNumber: memos.memoNumber,
      sourceMemoNumber: memos.sourceMemoNumber,
      folderNumber: memos.folderNumber,
      memoDate: memos.memoDate,
      invoiceNumber: memos.invoiceNumber,
      invoiceDate: memos.invoiceDate,
      referenceNumber: memos.referenceNumber,
      destinationWarehouseId: memos.destinationWarehouseId,
      sourceWarehouseId: warehouses.id,
      sourceWarehouseName: warehouses.name,
      destinationName: parties.name,
    })
    .from(memos)
    .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
    .leftJoin(parties, eq(memos.partyId, parties.id))
    .where(and(eq(memos.type, "outbound"), eq(memos.status, "approved")))
    .orderBy(desc(memos.memoDate), desc(memos.id));

  const possible = outboundRows.filter(row =>
    row.sourceWarehouseId !== targetWarehouseId &&
    (row.destinationWarehouseId !== null
      ? row.destinationWarehouseId === targetWarehouseId
      : normalizeName(row.destinationName) === normalizeName(targetWarehouse.name))
  );
  if (!possible.length) return [];

  const sourceIds = possible.map(row => row.id);
  const importedRows = await db
    .select({ relatedMemoId: memos.relatedMemoId })
    .from(memos)
    .where(and(eq(memos.type, "inbound"), inArray(memos.relatedMemoId, sourceIds)));
  const importedIds = new Set(
    importedRows.map(row => row.relatedMemoId).filter((id): id is number => id !== null)
  );

  const sourceWarehouseNames = Array.from(
    new Set(possible.map(row => row.sourceWarehouseName.trim()))
  );
  const sourceParties = sourceWarehouseNames.length
    ? await db
        .select({ id: parties.id, name: parties.name })
        .from(parties)
        .where(inArray(parties.name, sourceWarehouseNames))
    : [];
  const sourcePartyByName = new Map(
    sourceParties.map(row => [normalizeName(row.name), row.id])
  );

  const itemRows = await db
    .select({ memoId: memoItems.memoId, itemCount: memoItems.id })
    .from(memoItems)
    .where(inArray(memoItems.memoId, sourceIds));
  const itemCounts = new Map<number, number>();
  for (const row of itemRows)
    itemCounts.set(row.memoId, (itemCounts.get(row.memoId) ?? 0) + 1);

  return possible.map(row => ({
    id: row.id,
    memoNumber: row.memoNumber,
    sourceMemoNumber: row.sourceMemoNumber,
    folderNumber: row.folderNumber,
    memoDate: row.memoDate,
    invoiceNumber: row.invoiceNumber,
    invoiceDate: row.invoiceDate,
    referenceNumber: row.referenceNumber,
    sourceWarehouseName: row.sourceWarehouseName,
    targetWarehouseName: targetWarehouse.name,
    itemCount: itemCounts.get(row.id) ?? 0,
    alreadyImported: importedIds.has(row.id),
    sourcePartyId: sourcePartyByName.get(normalizeName(row.sourceWarehouseName)) ?? null,
  })).filter(row => !row.alreadyImported);
}

export async function importIncomingTransfer(input: {
  sourceMemoId: number;
  targetWarehouseId: number;
  createdBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");

  return db.transaction(async tx => {
    const [source] = await tx
      .select({
        id: memos.id,
        memoNumber: memos.memoNumber,
        folderNumber: memos.folderNumber,
        memoDate: memos.memoDate,
        invoiceNumber: memos.invoiceNumber,
        invoiceDate: memos.invoiceDate,
        referenceNumber: memos.referenceNumber,
        destinationWarehouseId: memos.destinationWarehouseId,
        orderNumber: memos.orderNumber,
        orderDate: memos.orderDate,
        sourceWarehouseId: warehouses.id,
        sourceWarehouseName: warehouses.name,
        destinationName: parties.name,
      })
      .from(memos)
      .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
      .leftJoin(parties, eq(memos.partyId, parties.id))
      .where(and(eq(memos.id, input.sourceMemoId), eq(memos.type, "outbound"), eq(memos.status, "approved")))
      .limit(1);

    if (!source) throw new Error("فاتورة التسليم غير موجودة أو غير منفذة.");
    if (source.sourceWarehouseId === input.targetWarehouseId)
      throw new Error("لا يمكن استيراد فاتورة إلى نفس المستودع المصدر.");

    const [targetWarehouse] = await tx
      .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
      .from(warehouses)
      .where(eq(warehouses.id, input.targetWarehouseId))
      .limit(1);
    if (!targetWarehouse || !targetWarehouse.isActive)
      throw new Error("المستودع المستلم غير موجود أو غير نشط.");
    if (source.destinationWarehouseId !== null
      ? source.destinationWarehouseId !== input.targetWarehouseId
      : normalizeName(source.destinationName) !== normalizeName(targetWarehouse.name))
      throw new Error("هذه الفاتورة ليست موجهة إلى المستودع الحالي.");

    const [existingImport] = await tx
      .select({ id: memos.id })
      .from(memos)
      .where(and(eq(memos.type, "inbound"), eq(memos.relatedMemoId, source.id)))
      .limit(1);
    if (existingImport) throw new Error("تم استيراد هذه الفاتورة مسبقًا.");

    const [sourceParty] = await tx
      .select({ id: parties.id })
      .from(parties)
      .where(eq(parties.name, source.sourceWarehouseName))
      .limit(1);
    // The source warehouse and linked outbound memo identify the origin; a matching party is optional.

    const sourceItems = await tx
      .select({
        materialId: memoItems.materialId,
        quantity: memoItems.quantity,
        unitPrice: memoItems.unitPrice,
        notes: memoItems.notes,
      })
      .from(memoItems)
      .where(eq(memoItems.memoId, source.id));
    if (!sourceItems.length) throw new Error("فاتورة التسليم لا تحتوي على مواد.");

    if (targetWarehouse.name === SCRAP_WAREHOUSE)
      for (const item of sourceItems)
        item.materialId = await toScrapMaterial(tx, item.materialId);

    const folderNumber = source.folderNumber?.trim() || String(new Date(source.memoDate).getFullYear());
    const memoNumber = await getNextMemoSerialNumber("inbound", "return", folderNumber);
    const referenceNumber = source.referenceNumber?.trim() || source.invoiceNumber?.trim() || source.memoNumber;
    const postedAt = new Date();

    const insertedMemo = await tx.insert(memos).values({
      type: "inbound",
      memoNumber,
      sourceMemoNumber: source.memoNumber,
      relatedMemoId: source.id,
      status: "approved",
      approvedBy: input.createdBy,
      approvedAt: postedAt,
      reviewedBy: input.createdBy,
      reviewedAt: postedAt,
      warehouseId: input.targetWarehouseId,
      partyId: sourceParty?.id ?? null,
      folderNumber,
      orderNumber: source.orderNumber,
      orderDate: source.orderDate,
      invoiceNumber: source.invoiceNumber,
      invoiceDate: source.invoiceDate,
      referenceNumber,
      memoDate: source.memoDate,
      notes: "__memo_classification:return__ استيراد فاتورة تسليم من مستودع آخر",
      createdBy: input.createdBy,
    });
    const inboundMemoId = Number(insertedMemo[0].insertId);

    await tx.insert(memoItems).values(sourceItems.map(item => ({
      memoId: inboundMemoId,
      materialId: item.materialId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      notes: item.notes,
    })));
    const insertedItems = await tx
      .select()
      .from(memoItems)
      .where(eq(memoItems.memoId, inboundMemoId));

    for (const item of insertedItems) {
      const quantity = Number(item.quantity);
      const [balance] = await tx
        .select()
        .from(inventoryBalances)
        .where(and(
          eq(inventoryBalances.materialId, item.materialId),
          eq(inventoryBalances.warehouseId, input.targetWarehouseId),
        ))
        .limit(1)
        .for("update");

      if (balance) {
        await tx.update(inventoryBalances)
          .set({ onHandQuantity: sql`${inventoryBalances.onHandQuantity} + ${quantity}` })
          .where(eq(inventoryBalances.id, balance.id));
      } else {
        await tx.insert(inventoryBalances).values({
          materialId: item.materialId,
          warehouseId: input.targetWarehouseId,
          partyId: sourceParty?.id ?? null,
          openingQuantity: "0",
          onHandQuantity: String(quantity),
          reservedQuantity: "0",
        });
      }

      await tx.insert(stockMovements).values({
        materialId: item.materialId,
        warehouseId: input.targetWarehouseId,
        partyId: balance ? balance.partyId : sourceParty?.id ?? null,
        memoId: inboundMemoId,
        memoItemId: item.id,
        movementType: "inbound",
        quantityIn: String(quantity),
        quantityOut: "0",
        occurredAt: source.memoDate,
        createdBy: input.createdBy,
      });
    }

    return { success: true as const, id: inboundMemoId, sourceMemoId: source.id };
  });
}
