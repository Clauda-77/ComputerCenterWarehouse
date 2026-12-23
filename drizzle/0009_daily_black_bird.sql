CREATE TABLE `financeMemoRegister` (
	`id` int AUTO_INCREMENT NOT NULL,
	`serialNumber` varchar(64),
	`memoNumber` varchar(128) NOT NULL,
	`memoDate` timestamp NOT NULL,
	`source` enum('manual','excel','word') NOT NULL DEFAULT 'manual',
	`sourceFilename` varchar(255),
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `financeMemoRegister_id` PRIMARY KEY(`id`),
	CONSTRAINT `finance_memo_register_number_date_uq` UNIQUE(`memoNumber`,`memoDate`)
);
--> statement-breakpoint
ALTER TABLE `memos` DROP INDEX `memos_type_folder_number_uq`;--> statement-breakpoint
DROP INDEX `memos_status_idx` ON `memos`;--> statement-breakpoint
DROP INDEX `memos_date_idx` ON `memos`;--> statement-breakpoint
DROP INDEX `memos_party_idx` ON `memos`;--> statement-breakpoint
DROP INDEX `memos_related_idx` ON `memos`;--> statement-breakpoint
ALTER TABLE `memoReconciliations` ADD `financeMemoRegisterId` int;--> statement-breakpoint
ALTER TABLE `memos` ADD `destinationWarehouseId` int;--> statement-breakpoint
ALTER TABLE `financeMemoRegister` ADD CONSTRAINT `financeMemoRegister_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `finance_memo_register_date_idx` ON `financeMemoRegister` (`memoDate`);--> statement-breakpoint
ALTER TABLE `memoReconciliations` ADD CONSTRAINT `memoReconciliations_financeMemoRegisterId_financeMemoRegister_id_fk` FOREIGN KEY (`financeMemoRegisterId`) REFERENCES `financeMemoRegister`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `memo_reconciliations_finance_memo_idx` ON `memoReconciliations` (`financeMemoRegisterId`);--> statement-breakpoint
CREATE INDEX `memos_type_folder_number_idx` ON `memos` (`type`,`folderNumber`,`memoNumber`);--> statement-breakpoint
CREATE INDEX `memos_destination_warehouse_idx` ON `memos` (`destinationWarehouseId`);