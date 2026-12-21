import { and, asc, eq, inArray } from "drizzle-orm";
import {
  inventoryBalances,
  materials,
  memoReconciliations,
  memos,
  warehouses,
} from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Operational alerts (bundle 1): low/zero stock, old draft memos and
 * unmatched financial reconciliations, scoped to the warehouses the caller
 * is allowed to see (`null` = all warehouses, e.g. admin; `[]` = none).
 *
 * Lists are capped at ALERT_LIST_LIMIT entries; `counts` reflect the full
 * filtered totals (within the per-query fetch cap of FETCH_LIMIT rows,
 * ordered so the most urgent rows come first).
 */

export const ALERT_LIST_LIMIT = 50;
const FETCH_LIMIT = 5000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Fallback low-stock threshold when a material has no minimumStock set. */
export const DEFAULT_LOW_STOCK_THRESHOLD = 5;
/** Draft/pending-review memos older than this many days are alerted. */
export const OLD_DRAFT_DAYS = 7;

export type StockLevel = "zero" | "low";

export interface LowStockAlert {
  materialId: number;
  code: string;
  name: string;
  unit: string;
  warehouseId: number;
  warehouseName: string;
  quantity: number;
  minimumStock: number;
  level: StockLevel;
}

export interface OldDraftAlert {
  memoId: number;
  memoNumber: string;
  type: "inbound" | "outbound";
  status: "draft" | "pending_review";
  warehouseId: number;
  warehouseName: string;
  createdAt: Date;
  ageDays: number;
}

export interface UnmatchedAlert {
  reconciliationId: number;
  memoId: number;
  memoNumber: string;
  warehouseId: number;
  warehouseName: string;
  status: "pending" | "mismatch" | "not_found";
  differenceAmount: number;
}

export interface AlertsResult {
  lowStock: LowStockAlert[];
  oldDrafts: OldDraftAlert[];
  unmatched: UnmatchedAlert[];
  counts: {
    lowStock: number;
    oldDrafts: number;
    unmatched: number;
    total: number;
  };
}

export function emptyAlerts(): AlertsResult {
  return {
    lowStock: [],
    oldDrafts: [],
    unmatched: [],
    counts: { lowStock: 0, oldDrafts: 0, unmatched: 0, total: 0 },
  };
}

// ---------------------------------------------------------------------------
// Pure classification logic
// ---------------------------------------------------------------------------

function toNumber(value: number | string | null | undefined): number {
  if (value === null || value === undefined) return NaN;
  return typeof value === "number" ? value : Number(value);
}

/**
 * Classify a stock balance:
 * - quantity <= 0            -> "zero"
 * - quantity <= threshold    -> "low", where threshold is minimumStock when
 *   it is > 0, otherwise DEFAULT_LOW_STOCK_THRESHOLD (5)
 * - otherwise                -> null (no alert)
 * Non-numeric quantities return null.
 */
export function classifyStock(
  quantity: number | string | null | undefined,
  minimumStock: number | string | null | undefined
): StockLevel | null {
  const qty = toNumber(quantity);
  if (Number.isNaN(qty)) return null;
  if (qty <= 0) return "zero";
  const minimum = toNumber(minimumStock);
  const threshold =
    !Number.isNaN(minimum) && minimum > 0
      ? minimum
      : DEFAULT_LOW_STOCK_THRESHOLD;
  return qty <= threshold ? "low" : null;
}

/** True for draft/pending_review memos created more than 7 days ago. */
export function isOldDraft(
  status: string,
  createdAt: Date | string,
  now: Date = new Date()
): boolean {
  if (status !== "draft" && status !== "pending_review") return false;
  const created =
    createdAt instanceof Date ? createdAt.getTime() : new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return now.getTime() - created > OLD_DRAFT_DAYS * DAY_MS;
}

/**
 * True when a reconciliation needs attention: status mismatch/not_found
 * (regardless of amount), or still pending with a non-zero difference.
 */
export function isUnmatchedReconciliation(
  status: string,
  differenceAmount: number | string | null | undefined
): boolean {
  if (status === "mismatch" || status === "not_found") return true;
  if (status !== "pending") return false;
  const difference = toNumber(differenceAmount);
  return !Number.isNaN(difference) && Math.abs(difference) > 0;
}

// ---------------------------------------------------------------------------
// DB query
// ---------------------------------------------------------------------------

/**
 * Fetch alerts for the given warehouse scope.
 * `allowedWarehouseIds === null` means all warehouses; an empty array (or an
 * unavailable database) returns empty alerts.
 */
export async function getAlerts(
  allowedWarehouseIds: number[] | null,
  now: Date = new Date()
): Promise<AlertsResult> {
  if (allowedWarehouseIds !== null && allowedWarehouseIds.length === 0) {
    return emptyAlerts();
  }
  const db = await getDb();
  if (!db) return emptyAlerts();

  const scopedIds =
    allowedWarehouseIds === null
      ? null
      : Array.from(new Set(allowedWarehouseIds));

  const [balanceRows, memoRows, reconciliationRows] = await Promise.all([
    db
      .select({
        materialId: materials.id,
        code: materials.code,
        name: materials.name,
        unit: materials.unit,
        warehouseId: warehouses.id,
        warehouseName: warehouses.name,
        quantity: inventoryBalances.onHandQuantity,
        minimumStock: materials.minimumStock,
      })
      .from(inventoryBalances)
      .innerJoin(materials, eq(inventoryBalances.materialId, materials.id))
      .innerJoin(warehouses, eq(inventoryBalances.warehouseId, warehouses.id))
      .where(
        and(
          eq(materials.isActive, true),
          ...(scopedIds
            ? [inArray(inventoryBalances.warehouseId, scopedIds)]
            : [])
        )
      )
      .orderBy(asc(inventoryBalances.onHandQuantity))
      .limit(FETCH_LIMIT),
    db
      .select({
        memoId: memos.id,
        memoNumber: memos.memoNumber,
        type: memos.type,
        status: memos.status,
        warehouseId: warehouses.id,
        warehouseName: warehouses.name,
        createdAt: memos.createdAt,
      })
      .from(memos)
      .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
      .where(
        and(
          inArray(memos.status, ["draft", "pending_review"]),
          ...(scopedIds ? [inArray(memos.warehouseId, scopedIds)] : [])
        )
      )
      .orderBy(asc(memos.createdAt))
      .limit(FETCH_LIMIT),
    db
      .select({
        reconciliationId: memoReconciliations.id,
        memoId: memos.id,
        memoNumber: memos.memoNumber,
        warehouseId: warehouses.id,
        warehouseName: warehouses.name,
        status: memoReconciliations.status,
        differenceAmount: memoReconciliations.differenceAmount,
      })
      .from(memoReconciliations)
      .innerJoin(memos, eq(memoReconciliations.memoId, memos.id))
      .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
      .where(
        and(
          inArray(memoReconciliations.status, [
            "pending",
            "mismatch",
            "not_found",
          ]),
          ...(scopedIds ? [inArray(memos.warehouseId, scopedIds)] : [])
        )
      )
      .orderBy(asc(memoReconciliations.createdAt))
      .limit(FETCH_LIMIT),
  ]);

  const lowStock: LowStockAlert[] = [];
  for (const row of balanceRows) {
    const level = classifyStock(row.quantity, row.minimumStock);
    if (!level) continue;
    lowStock.push({
      materialId: row.materialId,
      code: row.code,
      name: row.name,
      unit: row.unit,
      warehouseId: row.warehouseId,
      warehouseName: row.warehouseName,
      quantity: Number(row.quantity),
      minimumStock: Number(row.minimumStock),
      level,
    });
  }
  // Zero stock first, then lowest quantity.
  lowStock.sort(
    (a, b) =>
      Number(b.level === "zero") - Number(a.level === "zero") ||
      a.quantity - b.quantity
  );

  const oldDrafts: OldDraftAlert[] = [];
  for (const row of memoRows) {
    if (!isOldDraft(row.status, row.createdAt, now)) continue;
    const createdAt =
      row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt);
    oldDrafts.push({
      memoId: row.memoId,
      memoNumber: row.memoNumber,
      type: row.type,
      status: row.status as OldDraftAlert["status"],
      warehouseId: row.warehouseId,
      warehouseName: row.warehouseName,
      createdAt,
      ageDays: Math.floor((now.getTime() - createdAt.getTime()) / DAY_MS),
    });
  }

  const unmatched: UnmatchedAlert[] = [];
  for (const row of reconciliationRows) {
    if (!isUnmatchedReconciliation(row.status, row.differenceAmount)) continue;
    unmatched.push({
      reconciliationId: row.reconciliationId,
      memoId: row.memoId,
      memoNumber: row.memoNumber,
      warehouseId: row.warehouseId,
      warehouseName: row.warehouseName,
      status: row.status as UnmatchedAlert["status"],
      differenceAmount: Number(row.differenceAmount),
    });
  }

  return {
    lowStock: lowStock.slice(0, ALERT_LIST_LIMIT),
    oldDrafts: oldDrafts.slice(0, ALERT_LIST_LIMIT),
    unmatched: unmatched.slice(0, ALERT_LIST_LIMIT),
    counts: {
      lowStock: lowStock.length,
      oldDrafts: oldDrafts.length,
      unmatched: unmatched.length,
      total: lowStock.length + oldDrafts.length + unmatched.length,
    },
  };
}
