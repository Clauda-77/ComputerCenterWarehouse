CREATE TABLE IF NOT EXISTS `inventoryCounts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `warehouseId` int NOT NULL,
  `countDate` timestamp NOT NULL,
  `status` enum('draft','pending_review','approved','rejected','cancelled')
    NOT NULL DEFAULT 'draft',
  `notes` text,
  `createdBy` int NOT NULL,
  `reviewedBy` int DEFAULT NULL,
  `approvedBy` int DEFAULT NULL,
  `reviewedAt` timestamp NULL DEFAULT NULL,
  `approvedAt` timestamp NULL DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `inventory_counts_warehouse_idx` (`warehouseId`),
  KEY `inventory_counts_date_idx` (`countDate`),
  KEY `inventory_counts_status_idx` (`status`),
  CONSTRAINT `inventory_counts_warehouse_fk`
    FOREIGN KEY (`warehouseId`) REFERENCES `warehouses` (`id`),
  CONSTRAINT `inventory_counts_created_by_fk`
    FOREIGN KEY (`createdBy`) REFERENCES `users` (`id`),
  CONSTRAINT `inventory_counts_reviewed_by_fk`
    FOREIGN KEY (`reviewedBy`) REFERENCES `users` (`id`),
  CONSTRAINT `inventory_counts_approved_by_fk`
    FOREIGN KEY (`approvedBy`) REFERENCES `users` (`id`)
);

CREATE TABLE IF NOT EXISTS `inventoryCountItems` (
  `id` int NOT NULL AUTO_INCREMENT,
  `countId` int NOT NULL,
  `materialId` int NOT NULL,
  `bookQuantity` decimal(15,3) NOT NULL DEFAULT '0',
  `actualQuantity` decimal(15,3) NOT NULL DEFAULT '0',
  `differenceQuantity` decimal(15,3) NOT NULL DEFAULT '0',
  `notes` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `inventory_count_material_uq` (`countId`, `materialId`),
  KEY `inventory_count_items_count_idx` (`countId`),
  KEY `inventory_count_items_material_idx` (`materialId`),
  CONSTRAINT `inventory_count_items_count_fk`
    FOREIGN KEY (`countId`) REFERENCES `inventoryCounts` (`id`),
  CONSTRAINT `inventory_count_items_material_fk`
    FOREIGN KEY (`materialId`) REFERENCES `materials` (`id`)
);