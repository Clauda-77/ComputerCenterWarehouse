CREATE TABLE `inventoryCountItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`countId` int NOT NULL,
	`materialId` int NOT NULL,
	`bookQuantity` decimal(15,3) NOT NULL DEFAULT '0',
	`actualQuantity` decimal(15,3) NOT NULL DEFAULT '0',
	`differenceQuantity` decimal(15,3) NOT NULL DEFAULT '0',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inventoryCountItems_id` PRIMARY KEY(`id`),
	CONSTRAINT `inventory_count_material_uq` UNIQUE(`countId`,`materialId`)
);
--> statement-breakpoint
CREATE TABLE `inventoryCounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`warehouseId` int NOT NULL,
	`countDate` timestamp NOT NULL,
	`status` enum('draft','pending_review','approved','rejected','cancelled') NOT NULL DEFAULT 'draft',
	`notes` text,
	`createdBy` int NOT NULL,
	`reviewedBy` int,
	`approvedBy` int,
	`reviewedAt` timestamp,
	`approvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `inventoryCounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `memos` DROP INDEX `memos_type_number_uq`;--> statement-breakpoint
ALTER TABLE `stockMovements` MODIFY COLUMN `movementType` enum('opening','inbound','outbound','adjustment','inventory_count','transfer_in','transfer_out') NOT NULL;--> statement-breakpoint
ALTER TABLE `warehouses` MODIFY COLUMN `kind` enum('central','branch','storage');--> statement-breakpoint
ALTER TABLE `memos` ADD `sourceMemoNumber` varchar(64);--> statement-breakpoint
ALTER TABLE `users` ADD `username` varchar(64);--> statement-breakpoint
ALTER TABLE `users` ADD `passwordHash` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `authVersion` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `memos` ADD CONSTRAINT `memos_type_folder_number_uq` UNIQUE(`type`,`folderNumber`,`memoNumber`);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_username_uq` UNIQUE(`username`);--> statement-breakpoint
ALTER TABLE `inventoryCountItems` ADD CONSTRAINT `inventoryCountItems_countId_inventoryCounts_id_fk` FOREIGN KEY (`countId`) REFERENCES `inventoryCounts`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventoryCountItems` ADD CONSTRAINT `inventoryCountItems_materialId_materials_id_fk` FOREIGN KEY (`materialId`) REFERENCES `materials`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventoryCounts` ADD CONSTRAINT `inventoryCounts_warehouseId_warehouses_id_fk` FOREIGN KEY (`warehouseId`) REFERENCES `warehouses`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventoryCounts` ADD CONSTRAINT `inventoryCounts_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventoryCounts` ADD CONSTRAINT `inventoryCounts_reviewedBy_users_id_fk` FOREIGN KEY (`reviewedBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventoryCounts` ADD CONSTRAINT `inventoryCounts_approvedBy_users_id_fk` FOREIGN KEY (`approvedBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `inventory_count_items_count_idx` ON `inventoryCountItems` (`countId`);--> statement-breakpoint
CREATE INDEX `inventory_count_items_material_idx` ON `inventoryCountItems` (`materialId`);--> statement-breakpoint
CREATE INDEX `inventory_counts_warehouse_idx` ON `inventoryCounts` (`warehouseId`);--> statement-breakpoint
CREATE INDEX `inventory_counts_date_idx` ON `inventoryCounts` (`countDate`);--> statement-breakpoint
CREATE INDEX `inventory_counts_status_idx` ON `inventoryCounts` (`status`);