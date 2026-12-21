-- إصلاح إسناد المستودعات:
-- يسمح للمستخدمين المختلفين بالعمل في المستودع نفسه، ويمنع تكرار
-- الإسناد نفسه للمستخدم نفسه.
-- الترحيل متسامح مع قواعد البيانات التي لم يكن فيها القيد القديم موجودًا.

SET @drop_legacy_unique_sql := (
  SELECT IF(COUNT(*) > 0,
    CONCAT(
      'ALTER TABLE `userwarehouses` DROP INDEX `',
      MAX(index_name),
      '`'
    ),
    'SELECT 1'
  )
  FROM information_schema.statistics
  WHERE table_schema = DATABASE()
    AND table_name = 'userwarehouses'
    AND non_unique = 0
    AND index_name <> 'PRIMARY'
    AND index_name <> 'userwarehouses_user_warehouse_uq'
  GROUP BY index_name
  HAVING COUNT(*) = 1 AND MAX(column_name) = 'warehouseId'
  LIMIT 1
);

SET @drop_legacy_unique_sql := COALESCE(@drop_legacy_unique_sql, 'SELECT 1');
PREPARE drop_legacy_unique FROM @drop_legacy_unique_sql;
EXECUTE drop_legacy_unique;
DEALLOCATE PREPARE drop_legacy_unique;

DELETE duplicate_assignment
FROM `userwarehouses` AS duplicate_assignment
INNER JOIN `userwarehouses` AS kept_assignment
  ON kept_assignment.userId = duplicate_assignment.userId
 AND kept_assignment.warehouseId = duplicate_assignment.warehouseId
 AND kept_assignment.id < duplicate_assignment.id;

SET @add_scope_unique_sql := (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE `userwarehouses` ADD UNIQUE INDEX `userwarehouses_user_warehouse_uq` (`userId`, `warehouseId`)',
    'SELECT 1'
  )
  FROM information_schema.statistics
  WHERE table_schema = DATABASE()
    AND table_name = 'userwarehouses'
    AND index_name = 'userwarehouses_user_warehouse_uq'
);

PREPARE add_scope_unique FROM @add_scope_unique_sql;
EXECUTE add_scope_unique;
DEALLOCATE PREPARE add_scope_unique;
