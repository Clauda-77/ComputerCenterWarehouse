// import { boolean, decimal, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

// export const userRoles = ["user", "warehouse_keeper", "data_entry", "reviewer", "admin"] as const;
// export type WarehouseRole = (typeof userRoles)[number];

// export const users = mysqlTable("users", {
//   id: int("id").autoincrement().primaryKey(),
//   openId: varchar("openId", { length: 64 }).notNull().unique(),
//   name: text("name"),
//   email: varchar("email", { length: 320 }),
//   username: varchar("username", { length: 64 }),
//   passwordHash: varchar("passwordHash", { length: 255 }),
//   authVersion: int("authVersion").default(0).notNull(),
//   loginMethod: varchar("loginMethod", { length: 64 }),
//   role: mysqlEnum("role", userRoles).default("data_entry").notNull(),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
//   updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
//   lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
// }, table => [uniqueIndex("users_username_uq").on(table.username)]);

// export const warehouses = mysqlTable("warehouses", {
//   id: int("id").autoincrement().primaryKey(),
//   code: varchar("code", { length: 64 }).notNull().unique(),
//   name: varchar("name", { length: 255 }).notNull(),
//   // kind: mysqlEnum("kind", ["central", "branch", "storage"]).default("branch").notNull(),
//   kind: mysqlEnum("kind", ["central", "branch", "storage"]), 
//   isActive: boolean("isActive").default(true).notNull(),
//   notes: text("notes"),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
//   updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
// });

// export const userWarehouses = mysqlTable("userwarehouses", {
//   id: int("id").autoincrement().primaryKey(),
//   userId: int("userId").notNull(),
//   warehouseId: int("warehouseId").notNull(),
//   assignedBy: int("assignedBy"),
//   assignedAt: timestamp("assignedAt").defaultNow().notNull(),
// }, table => [
//   uniqueIndex("userwarehouses_user_warehouse_uq").on(table.userId, table.warehouseId),
//   index("userwarehouses_userId_idx").on(table.userId),
//   index("userwarehouses_warehouseId_idx").on(table.warehouseId),
//   index("userwarehouses_assignedBy_idx").on(table.assignedBy),
// ]);

// export const parties = mysqlTable("parties", {
//   id: int("id").autoincrement().primaryKey(),
//   legacyNumber: varchar("legacyNumber", { length: 64 }),
//   name: varchar("name", { length: 255 }).notNull(),
//   type: mysqlEnum("type", ["supplier", "recipient", "both", "internal"]).default("both").notNull(),
//   phone: varchar("phone", { length: 64 }),
//   address: text("address"),
//   isActive: boolean("isActive").default(true).notNull(),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
//   updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
// }, table => [index("parties_name_idx").on(table.name)]);

// export const colleges = mysqlTable("colleges", {
//   id: int("id").autoincrement().primaryKey(),
//   code: varchar("code", { length: 64 }),
//   name: varchar("name", { length: 255 }).notNull(),
//   notes: text("notes"),
//   isActive: boolean("isActive").default(true).notNull(),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
//   updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
// }, table => [index("colleges_name_idx").on(table.name)]);

// export const materials = mysqlTable("materials", {
//   id: int("id").autoincrement().primaryKey(),
//   code: varchar("code", { length: 64 }).notNull().unique(),
//   name: varchar("name", { length: 500 }).notNull(),
//   description: text("description"),
//   unit: varchar("unit", { length: 64 }).notNull(),
//   barcode: varchar("barcode", { length: 128 }),
//   minimumStock: decimal("minimumStock", { precision: 15, scale: 3 }).default("0").notNull(),
//   isActive: boolean("isActive").default(true).notNull(),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
//   updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
// }, table => [index("materials_name_idx").on(table.name), index("materials_barcode_idx").on(table.barcode)]);

// export const inventoryBalances = mysqlTable("inventoryBalances", {
//   id: int("id").autoincrement().primaryKey(),
//   materialId: int("materialId").notNull().references(() => materials.id),
//   warehouseId: int("warehouseId").notNull().references(() => warehouses.id),
//   partyId: int("partyId").references(() => parties.id),
//   openingQuantity: decimal("openingQuantity", { precision: 15, scale: 3 }).default("0").notNull(),
//   onHandQuantity: decimal("onHandQuantity", { precision: 15, scale: 3 }).default("0").notNull(),
//   reservedQuantity: decimal("reservedQuantity", { precision: 15, scale: 3 }).default("0").notNull(),
//   updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
// }, table => [
//   uniqueIndex("inventory_balance_scope_uq").on(table.materialId, table.warehouseId, table.partyId),
//   index("inventory_balance_material_idx").on(table.materialId),
//   index("inventory_balance_warehouse_idx").on(table.warehouseId),
// ]);



// export const inventoryCountStatuses = [
//   "draft",
//   "pending_review",
//   "approved",
//   "rejected",
//   "cancelled",
// ] as const;

// export const inventoryCounts = mysqlTable(
//   "inventoryCounts",
//   {
//     id: int("id").autoincrement().primaryKey(),
//     warehouseId: int("warehouseId")
//       .notNull()
//       .references(() => warehouses.id),
//     countDate: timestamp("countDate").notNull(),
//     status: mysqlEnum("status", inventoryCountStatuses)
//       .default("draft")
//       .notNull(),
//     notes: text("notes"),
//     createdBy: int("createdBy")
//       .notNull()
//       .references(() => users.id),
//     reviewedBy: int("reviewedBy").references(() => users.id),
//     approvedBy: int("approvedBy").references(() => users.id),
//     reviewedAt: timestamp("reviewedAt"),
//     approvedAt: timestamp("approvedAt"),
//     createdAt: timestamp("createdAt").defaultNow().notNull(),
//     updatedAt: timestamp("updatedAt")
//       .defaultNow()
//       .onUpdateNow()
//       .notNull(),
//   },
//   table => [
//     index("inventory_counts_warehouse_idx").on(table.warehouseId),
//     index("inventory_counts_date_idx").on(table.countDate),
//     index("inventory_counts_status_idx").on(table.status),
//   ]
// );

// export const inventoryCountItems = mysqlTable(
//   "inventoryCountItems",
//   {
//     id: int("id").autoincrement().primaryKey(),
//     countId: int("countId")
//       .notNull()
//       .references(() => inventoryCounts.id),
//     materialId: int("materialId")
//       .notNull()
//       .references(() => materials.id),
//     bookQuantity: decimal("bookQuantity", {
//       precision: 15,
//       scale: 3,
//     })
//       .default("0")
//       .notNull(),
//     actualQuantity: decimal("actualQuantity", {
//       precision: 15,
//       scale: 3,
//     })
//       .default("0")
//       .notNull(),
//     differenceQuantity: decimal("differenceQuantity", {
//       precision: 15,
//       scale: 3,
//     })
//       .default("0")
//       .notNull(),
//     notes: text("notes"),
//     createdAt: timestamp("createdAt").defaultNow().notNull(),
//   },
//   table => [
//     uniqueIndex("inventory_count_material_uq").on(
//       table.countId,
//       table.materialId
//     ),
//     index("inventory_count_items_count_idx").on(table.countId),
//     index("inventory_count_items_material_idx").on(table.materialId),
//   ]
// );


// export const memos = mysqlTable("memos", {
//   id: int("id").autoincrement().primaryKey(),
//   type: mysqlEnum("type", ["inbound", "outbound"]).notNull(),
//   memoNumber: varchar("memoNumber", { length: 64 }).notNull(),
//   sourceMemoNumber: varchar("sourceMemoNumber", { length: 64 }),
//   status: mysqlEnum("status", ["draft", "pending_review", "approved", "rejected", "cancelled"]).default("draft").notNull(),
//   warehouseId: int("warehouseId").notNull().references(() => warehouses.id),
//   partyId: int("partyId").references(() => parties.id),
//   relatedMemoId: int("relatedMemoId"),
//   folderNumber: varchar("folderNumber", { length: 64 }),
//   orderNumber: varchar("orderNumber", { length: 128 }),
//   orderDate: timestamp("orderDate"),
//   invoiceNumber: varchar("invoiceNumber", { length: 128 }),
//   invoiceDate: timestamp("invoiceDate"),
//   referenceNumber: varchar("referenceNumber", { length: 128 }),
//   referenceDate: timestamp("referenceDate"),
//   memoDate: timestamp("memoDate").notNull(),
//   notes: text("notes"),
//   createdBy: int("createdBy").notNull().references(() => users.id),
//   reviewedBy: int("reviewedBy").references(() => users.id),
//   approvedBy: int("approvedBy").references(() => users.id),
//   reviewedAt: timestamp("reviewedAt"),
//   approvedAt: timestamp("approvedAt"),
//   printedAt: timestamp("printedAt"),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
//   updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
// }, table => [
//   uniqueIndex("memos_type_folder_number_uq").on(table.type, table.folderNumber, table.memoNumber),
//   index("memos_status_idx").on(table.status),
//   index("memos_date_idx").on(table.memoDate),
//   index("memos_party_idx").on(table.partyId),
//   index("memos_related_idx").on(table.relatedMemoId),
// ]);

// export const memoItems = mysqlTable("memoItems", {
//   id: int("id").autoincrement().primaryKey(),
//   memoId: int("memoId").notNull().references(() => memos.id),
//   materialId: int("materialId").notNull().references(() => materials.id),
//   quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull(),
//   unitPrice: decimal("unitPrice", { precision: 18, scale: 2 }),
//   notes: text("notes"),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
// }, table => [index("memo_items_memo_idx").on(table.memoId), index("memo_items_material_idx").on(table.materialId)]);

// export const stockMovements = mysqlTable("stockMovements", {
//   id: int("id").autoincrement().primaryKey(),
//   materialId: int("materialId").notNull().references(() => materials.id),
//   warehouseId: int("warehouseId").notNull().references(() => warehouses.id),
//   partyId: int("partyId").references(() => parties.id),
//   memoId: int("memoId").references(() => memos.id),
//   memoItemId: int("memoItemId").references(() => memoItems.id),
//   movementType: mysqlEnum("movementType", ["opening", "inbound", "outbound", "adjustment", "transfer_in", "transfer_out"]).notNull(),
//   quantityIn: decimal("quantityIn", { precision: 15, scale: 3 }).default("0").notNull(),
//   quantityOut: decimal("quantityOut", { precision: 15, scale: 3 }).default("0").notNull(),
//   occurredAt: timestamp("occurredAt").notNull(),
//   createdBy: int("createdBy").references(() => users.id),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
// }, table => [
//   index("stock_movements_material_date_idx").on(table.materialId, table.occurredAt),
//   index("stock_movements_warehouse_date_idx").on(table.warehouseId, table.occurredAt),
// ]);

// export const importBatches = mysqlTable("importBatches", {
//   id: int("id").autoincrement().primaryKey(),
//   category: mysqlEnum("category", ["materials", "balances", "memos", "parties", "finance"]).notNull(),
//   originalFilename: varchar("originalFilename", { length: 255 }).notNull(),
//   storageKey: varchar("storageKey", { length: 500 }),
//   status: mysqlEnum("status", ["uploaded", "validating", "validated", "imported", "failed"]).default("uploaded").notNull(),
//   totalRows: int("totalRows").default(0).notNull(),
//   importedRows: int("importedRows").default(0).notNull(),
//   errorSummary: text("errorSummary"),
//   createdBy: int("createdBy").notNull().references(() => users.id),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
//   completedAt: timestamp("completedAt"),
// });

// export const adminAuditLogs = mysqlTable("adminAuditLogs", {
//   id: int("id").autoincrement().primaryKey(),
//   actorId: int("actorId").notNull().references(() => users.id),
//   action: mysqlEnum("action", ["memo_deleted", "user_role_changed", "user_created", "material_created", "material_updated", "material_deactivated", "material_deleted", "warehouse_created", "warehouse_updated", "warehouse_deactivated", "warehouse_deleted", "party_created", "party_updated", "party_deactivated", "college_created", "college_updated", "college_deactivated", "memo_created", "memo_reviewed", "memo_cancelled", "memo_approved", "import_committed", "memo_import_committed", "financial_entry_created", "memo_reconciled"]).notNull(),
//   entityType: mysqlEnum("entityType", ["memo", "user", "material", "warehouse", "party", "college", "import_batch"]).notNull(),
//   entityId: int("entityId").notNull(),
//   entityLabel: varchar("entityLabel", { length: 255 }),
//   details: text("details"),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
// }, table => [
//   index("admin_audit_actor_idx").on(table.actorId),
//   index("admin_audit_created_idx").on(table.createdAt),
//   index("admin_audit_entity_idx").on(table.entityType, table.entityId),
// ]);

// export const financialEntries = mysqlTable("financialEntries", {
//   id: int("id").autoincrement().primaryKey(),
//   entryNumber: varchar("entryNumber", { length: 128 }).notNull(),
//   entryDate: timestamp("entryDate").notNull(),
//   warehouseId: int("warehouseId").notNull().references(() => warehouses.id),
//   invoiceNumber: varchar("invoiceNumber", { length: 128 }),
//   disbursementNumber: varchar("disbursementNumber", { length: 128 }),
//   receiptMemoNumber: varchar("receiptMemoNumber", { length: 128 }),
//   referenceNumber: varchar("referenceNumber", { length: 128 }),
//   amount: decimal("amount", { precision: 18, scale: 2 }).notNull().default("0"),
//   currency: varchar("currency", { length: 16 }).default("SYP").notNull(),
//   description: text("description"),
//   source: mysqlEnum("source", ["manual", "excel", "legacy", "memo_auto"]).default("manual").notNull(),
//   createdBy: int("createdBy").notNull().references(() => users.id),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
// }, table => [
//   uniqueIndex("financial_entries_number_warehouse_uq").on(table.entryNumber, table.warehouseId),
//   index("financial_entries_date_idx").on(table.entryDate),
//   index("financial_entries_invoice_idx").on(table.invoiceNumber),
//   index("financial_entries_disbursement_idx").on(table.disbursementNumber),
//   index("financial_entries_receipt_memo_idx").on(table.receiptMemoNumber),
//   index("financial_entries_warehouse_idx").on(table.warehouseId),
// ]);

// export const memoReconciliations = mysqlTable("memoReconciliations", {
//   id: int("id").autoincrement().primaryKey(),
//   memoId: int("memoId").notNull().references(() => memos.id),
//   financialEntryId: int("financialEntryId").references(() => financialEntries.id),
//   status: mysqlEnum("status", ["pending", "matched", "mismatch", "not_found", "waived"]).default("pending").notNull(),
//   differenceAmount: decimal("differenceAmount", { precision: 18, scale: 2 }).default("0").notNull(),
//   matchedBy: int("matchedBy").references(() => users.id),
//   matchedAt: timestamp("matchedAt"),
//   notes: text("notes"),
//   createdAt: timestamp("createdAt").defaultNow().notNull(),
// }, table => [
//   uniqueIndex("memo_reconciliations_memo_uq").on(table.memoId),
//   index("memo_reconciliations_status_idx").on(table.status),
// ]);

// export type User = typeof users.$inferSelect;
// export type InsertUser = typeof users.$inferInsert;

// export type InventoryCount = typeof inventoryCounts.$inferSelect;
// export type InventoryCountItem = typeof inventoryCountItems.$inferSelect;
import { boolean, decimal, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const userRoles = ["user", "warehouse_keeper", "data_entry", "reviewer", "admin"] as const;
export type WarehouseRole = (typeof userRoles)[number];

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  username: varchar("username", { length: 64 }),
  passwordHash: varchar("passwordHash", { length: 255 }),
  authVersion: int("authVersion").default(0).notNull(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", userRoles).default("data_entry").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
}, table => [uniqueIndex("users_username_uq").on(table.username)]);

export const warehouses = mysqlTable("warehouses", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  // kind: mysqlEnum("kind", ["central", "branch", "storage"]).default("branch").notNull(),
  kind: mysqlEnum("kind", ["central", "branch", "storage"]), 
  isActive: boolean("isActive").default(true).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const userWarehouses = mysqlTable("userwarehouses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  warehouseId: int("warehouseId").notNull(),
  assignedBy: int("assignedBy"),
  assignedAt: timestamp("assignedAt").defaultNow().notNull(),
}, table => [
  uniqueIndex("userwarehouses_user_warehouse_uq").on(table.userId, table.warehouseId),
  index("userwarehouses_userId_idx").on(table.userId),
  index("userwarehouses_warehouseId_idx").on(table.warehouseId),
  index("userwarehouses_assignedBy_idx").on(table.assignedBy),
]);

export const parties = mysqlTable("parties", {
  id: int("id").autoincrement().primaryKey(),
  legacyNumber: varchar("legacyNumber", { length: 64 }),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["supplier", "recipient", "both", "internal"]).default("both").notNull(),
  phone: varchar("phone", { length: 64 }),
  address: text("address"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("parties_name_idx").on(table.name)]);

export const colleges = mysqlTable("colleges", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 64 }),
  name: varchar("name", { length: 255 }).notNull(),
  notes: text("notes"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("colleges_name_idx").on(table.name)]);

export const materials = mysqlTable("materials", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 500 }).notNull(),
  description: text("description"),
  unit: varchar("unit", { length: 64 }).notNull(),
  barcode: varchar("barcode", { length: 128 }),
  minimumStock: decimal("minimumStock", { precision: 15, scale: 3 }).default("0").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("materials_name_idx").on(table.name), index("materials_barcode_idx").on(table.barcode)]);

export const inventoryBalances = mysqlTable("inventoryBalances", {
  id: int("id").autoincrement().primaryKey(),
  materialId: int("materialId").notNull().references(() => materials.id),
  warehouseId: int("warehouseId").notNull().references(() => warehouses.id),
  partyId: int("partyId").references(() => parties.id),
  openingQuantity: decimal("openingQuantity", { precision: 15, scale: 3 }).default("0").notNull(),
  onHandQuantity: decimal("onHandQuantity", { precision: 15, scale: 3 }).default("0").notNull(),
  reservedQuantity: decimal("reservedQuantity", { precision: 15, scale: 3 }).default("0").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [
  uniqueIndex("inventory_balance_scope_uq").on(table.materialId, table.warehouseId, table.partyId),
  index("inventory_balance_material_idx").on(table.materialId),
  index("inventory_balance_warehouse_idx").on(table.warehouseId),
]);



export const inventoryCountStatuses = [
  "draft",
  "pending_review",
  "approved",
  "rejected",
  "cancelled",
] as const;

export const inventoryCounts = mysqlTable(
  "inventoryCounts",
  {
    id: int("id").autoincrement().primaryKey(),
    warehouseId: int("warehouseId")
      .notNull()
      .references(() => warehouses.id),
    countDate: timestamp("countDate").notNull(),
    status: mysqlEnum("status", inventoryCountStatuses)
      .default("draft")
      .notNull(),
    notes: text("notes"),
    createdBy: int("createdBy")
      .notNull()
      .references(() => users.id),
    reviewedBy: int("reviewedBy").references(() => users.id),
    approvedBy: int("approvedBy").references(() => users.id),
    reviewedAt: timestamp("reviewedAt"),
    approvedAt: timestamp("approvedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt")
      .defaultNow()
      .onUpdateNow()
      .notNull(),
  },
  table => [
    index("inventory_counts_warehouse_idx").on(table.warehouseId),
    index("inventory_counts_date_idx").on(table.countDate),
    index("inventory_counts_status_idx").on(table.status),
  ]
);

export const inventoryCountItems = mysqlTable(
  "inventoryCountItems",
  {
    id: int("id").autoincrement().primaryKey(),
    countId: int("countId")
      .notNull()
      .references(() => inventoryCounts.id),
    materialId: int("materialId")
      .notNull()
      .references(() => materials.id),
    bookQuantity: decimal("bookQuantity", {
      precision: 15,
      scale: 3,
    })
      .default("0")
      .notNull(),
    actualQuantity: decimal("actualQuantity", {
      precision: 15,
      scale: 3,
    })
      .default("0")
      .notNull(),
    differenceQuantity: decimal("differenceQuantity", {
      precision: 15,
      scale: 3,
    })
      .default("0")
      .notNull(),
    notes: text("notes"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [
    uniqueIndex("inventory_count_material_uq").on(
      table.countId,
      table.materialId
    ),
    index("inventory_count_items_count_idx").on(table.countId),
    index("inventory_count_items_material_idx").on(table.materialId),
  ]
);


export const memos = mysqlTable("memos", {
  id: int("id").autoincrement().primaryKey(),
  type: mysqlEnum("type", ["inbound", "outbound"]).notNull(),
  memoNumber: varchar("memoNumber", { length: 64 }).notNull(),
  sourceMemoNumber: varchar("sourceMemoNumber", { length: 64 }),
  status: mysqlEnum("status", ["draft", "pending_review", "approved", "rejected", "cancelled"]).default("draft").notNull(),
  warehouseId: int("warehouseId").notNull().references(() => warehouses.id),
  partyId: int("partyId").references(() => parties.id),
  destinationWarehouseId: int("destinationWarehouseId"),
  relatedMemoId: int("relatedMemoId"),
  folderNumber: varchar("folderNumber", { length: 64 }),
  orderNumber: varchar("orderNumber", { length: 128 }),
  orderDate: timestamp("orderDate"),
  invoiceNumber: varchar("invoiceNumber", { length: 128 }),
  invoiceDate: timestamp("invoiceDate"),
  referenceNumber: varchar("referenceNumber", { length: 128 }),
  referenceDate: timestamp("referenceDate"),
  memoDate: timestamp("memoDate").notNull(),
  notes: text("notes"),
  createdBy: int("createdBy").notNull().references(() => users.id),
  reviewedBy: int("reviewedBy").references(() => users.id),
  approvedBy: int("approvedBy").references(() => users.id),
  reviewedAt: timestamp("reviewedAt"),
  approvedAt: timestamp("approvedAt"),
  printedAt: timestamp("printedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [

  index("memos_type_folder_number_idx").on(
  table.type,
  table.folderNumber,
  table.memoNumber
  ),
  index("memos_destination_warehouse_idx").on(table.destinationWarehouseId),
//   uniqueIndex("memos_type_folder_number_uq").on(table.type, table.folderNumber, table.memoNumber),
//   index("memos_status_idx").on(table.status),
//   index("memos_date_idx").on(table.memoDate),
//   index("memos_party_idx").on(table.partyId),
//   index("memos_related_idx").on(table.relatedMemoId),
]);

export const memoItems = mysqlTable("memoItems", {
  id: int("id").autoincrement().primaryKey(),
  memoId: int("memoId").notNull().references(() => memos.id),
  materialId: int("materialId").notNull().references(() => materials.id),
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull(),
  unitPrice: decimal("unitPrice", { precision: 18, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [index("memo_items_memo_idx").on(table.memoId), index("memo_items_material_idx").on(table.materialId)]);

export const stockMovements = mysqlTable("stockMovements", {
  id: int("id").autoincrement().primaryKey(),
  materialId: int("materialId").notNull().references(() => materials.id),
  warehouseId: int("warehouseId").notNull().references(() => warehouses.id),
  partyId: int("partyId").references(() => parties.id),
  memoId: int("memoId").references(() => memos.id),
  memoItemId: int("memoItemId").references(() => memoItems.id),
  movementType: mysqlEnum("movementType", ["opening", "inbound", "outbound", "adjustment", "inventory_count", "transfer_in", "transfer_out"]).notNull(),
  quantityIn: decimal("quantityIn", { precision: 15, scale: 3 }).default("0").notNull(),
  quantityOut: decimal("quantityOut", { precision: 15, scale: 3 }).default("0").notNull(),
  occurredAt: timestamp("occurredAt").notNull(),
  createdBy: int("createdBy").references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  index("stock_movements_material_date_idx").on(table.materialId, table.occurredAt),
  index("stock_movements_warehouse_date_idx").on(table.warehouseId, table.occurredAt),
]);

export const importBatches = mysqlTable("importBatches", {
  id: int("id").autoincrement().primaryKey(),
  category: mysqlEnum("category", ["materials", "balances", "memos", "parties", "finance"]).notNull(),
  originalFilename: varchar("originalFilename", { length: 255 }).notNull(),
  storageKey: varchar("storageKey", { length: 500 }),
  status: mysqlEnum("status", ["uploaded", "validating", "validated", "imported", "failed"]).default("uploaded").notNull(),
  totalRows: int("totalRows").default(0).notNull(),
  importedRows: int("importedRows").default(0).notNull(),
  errorSummary: text("errorSummary"),
  createdBy: int("createdBy").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export const adminAuditLogs = mysqlTable("adminAuditLogs", {
  id: int("id").autoincrement().primaryKey(),
  actorId: int("actorId").notNull().references(() => users.id),
  action: mysqlEnum("action", ["memo_deleted", "user_role_changed", "user_created", "material_created", "material_updated", "material_deactivated", "material_deleted", "warehouse_created", "warehouse_updated", "warehouse_deactivated", "warehouse_deleted", "party_created", "party_updated", "party_deactivated", "college_created", "college_updated", "college_deactivated", "memo_created", "memo_reviewed", "memo_cancelled", "memo_approved", "import_committed", "memo_import_committed", "financial_entry_created", "memo_reconciled"]).notNull(),
  entityType: mysqlEnum("entityType", ["memo", "user", "material", "warehouse", "party", "college", "import_batch"]).notNull(),
  entityId: int("entityId").notNull(),
  entityLabel: varchar("entityLabel", { length: 255 }),
  details: text("details"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  index("admin_audit_actor_idx").on(table.actorId),
  index("admin_audit_created_idx").on(table.createdAt),
  index("admin_audit_entity_idx").on(table.entityType, table.entityId),
]);

export const financialEntries = mysqlTable("financialEntries", {
  id: int("id").autoincrement().primaryKey(),
  entryNumber: varchar("entryNumber", { length: 128 }).notNull(),
  entryDate: timestamp("entryDate").notNull(),
  warehouseId: int("warehouseId").notNull().references(() => warehouses.id),
  invoiceNumber: varchar("invoiceNumber", { length: 128 }),
  disbursementNumber: varchar("disbursementNumber", { length: 128 }),
  receiptMemoNumber: varchar("receiptMemoNumber", { length: 128 }),
  referenceNumber: varchar("referenceNumber", { length: 128 }),
  amount: decimal("amount", { precision: 18, scale: 2 }).notNull().default("0"),
  currency: varchar("currency", { length: 16 }).default("SYP").notNull(),
  description: text("description"),
  source: mysqlEnum("source", ["manual", "excel", "legacy", "memo_auto"]).default("manual").notNull(),
  createdBy: int("createdBy").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  uniqueIndex("financial_entries_number_warehouse_uq").on(table.entryNumber, table.warehouseId),
  index("financial_entries_date_idx").on(table.entryDate),
  index("financial_entries_invoice_idx").on(table.invoiceNumber),
  index("financial_entries_disbursement_idx").on(table.disbursementNumber),
  index("financial_entries_receipt_memo_idx").on(table.receiptMemoNumber),
  index("financial_entries_warehouse_idx").on(table.warehouseId),
]);

export const financeMemoRegister = mysqlTable("financeMemoRegister", {
  id: int("id").autoincrement().primaryKey(),
  serialNumber: varchar("serialNumber", { length: 64 }),
  memoNumber: varchar("memoNumber", { length: 128 }).notNull(),
  memoDate: timestamp("memoDate").notNull(),
  source: mysqlEnum("source", ["manual", "excel", "word"]).default("manual").notNull(),
  sourceFilename: varchar("sourceFilename", { length: 255 }),
  createdBy: int("createdBy").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  uniqueIndex("finance_memo_register_number_date_uq").on(table.memoNumber, table.memoDate),
  index("finance_memo_register_date_idx").on(table.memoDate),
]);

export const memoReconciliations = mysqlTable("memoReconciliations", {
  id: int("id").autoincrement().primaryKey(),
  memoId: int("memoId").notNull().references(() => memos.id),
  financialEntryId: int("financialEntryId").references(() => financialEntries.id),
  financeMemoRegisterId: int("financeMemoRegisterId").references(() => financeMemoRegister.id),
  status: mysqlEnum("status", ["pending", "matched", "mismatch", "not_found", "waived"]).default("pending").notNull(),
  differenceAmount: decimal("differenceAmount", { precision: 18, scale: 2 }).default("0").notNull(),
  matchedBy: int("matchedBy").references(() => users.id),
  matchedAt: timestamp("matchedAt"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  uniqueIndex("memo_reconciliations_memo_uq").on(table.memoId),
  index("memo_reconciliations_status_idx").on(table.status),
  index("memo_reconciliations_finance_memo_idx").on(table.financeMemoRegisterId),
]);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type InventoryCount = typeof inventoryCounts.$inferSelect;
export type InventoryCountItem = typeof inventoryCountItems.$inferSelect;

export const memoRemovedItems = mysqlTable("memoRemovedItems", {
  id: int("id").autoincrement().primaryKey(),
  memoId: int("memoId").notNull(),
  materialId: int("materialId").notNull(),
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull(),
  condition: varchar("itemCondition", { length: 16 }).notNull(),
}, table => [index("memo_removed_items_memo_idx").on(table.memoId)]);
