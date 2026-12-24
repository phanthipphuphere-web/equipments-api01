-- เติมรหัสครุภัณฑ์ให้แถวเดิมทุกแถวด้วยค่าที่ไม่ซ้ำกัน (EQ-0001, EQ-0002, ...)
-- Migration นี้ไม่เปลี่ยนโครงสร้างตาราง จึงสร้างด้วย --create-only แล้วเขียน SQL เอง
UPDATE `equipments`
SET `assetCode` = CONCAT('EQ-', LPAD(`id`, 4, '0'))
WHERE `assetCode` IS NULL;
