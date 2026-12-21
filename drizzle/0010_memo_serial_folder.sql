-- ربط الرقم التسلسلي بنوع المذكرة ورقم المجلد
ALTER TABLE `memos` DROP INDEX `memos_type_number_uq`;
ALTER TABLE `memos` ADD UNIQUE INDEX `memos_type_folder_number_uq` (`type`, `folderNumber`, `memoNumber`);
