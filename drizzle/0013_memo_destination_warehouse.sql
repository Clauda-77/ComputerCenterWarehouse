-- إضافة مستودع مستلم مباشر لمذكرات التسليم من نوع تحويل.
-- آمن لإعادة التشغيل على MySQL/MariaDB: يضيف العمود والفهرس عند غيابهما فقط.
-- لا يُضاف مفتاح أجنبي لتوافق قواعد البيانات التي تحمل مخططات أقدم.
SET @destination_column_exists := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'memos' AND COLUMN_NAME = 'destinationWarehouseId'
);
SET @destination_column_ddl := IF(
  @destination_column_exists = 0,
  'ALTER TABLE `memos` ADD COLUMN `destinationWarehouseId` INT NULL AFTER `partyId`',
  'SELECT 1'
);
PREPARE destination_column_stmt FROM @destination_column_ddl;
EXECUTE destination_column_stmt;
DEALLOCATE PREPARE destination_column_stmt;

SET @destination_index_exists := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'memos' AND INDEX_NAME = 'memos_destination_warehouse_idx'
);
SET @destination_index_ddl := IF(
  @destination_index_exists = 0,
  'CREATE INDEX `memos_destination_warehouse_idx` ON `memos` (`destinationWarehouseId`)',
  'SELECT 1'
);
PREPARE destination_index_stmt FROM @destination_index_ddl;
EXECUTE destination_index_stmt;
DEALLOCATE PREPARE destination_index_stmt;
