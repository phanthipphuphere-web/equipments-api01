# equipments-api: ระบบยืมอุปกรณ์ (NestJS + Prisma 7 + MySQL)

ใบงานที่ 4 เรื่อง Data Modeling และ Prisma Migration โจทย์ที่ 1 (ระบบยืมอุปกรณ์)

## ตารางข้อมูล

| ฟิลด์ | ชนิดใน MySQL | หมายเหตุ |
|---|---|---|
| id | INT AUTO_INCREMENT | คีย์หลัก |
| name | VARCHAR(120) | ไม่ว่าง |
| assetCode | VARCHAR(20) | Unique และ NOT NULL (เพิ่มใน Migration ที่ 2 และบังคับค่าใน Migration ที่ 4) |
| category | VARCHAR(30) | |
| pricePerDay | DECIMAL(10,2) | ตอบกลับเป็นตัวเลข |
| stock | INT DEFAULT 0 | ลดทีละหนึ่งเมื่อยืม |
| createdAt | DATETIME(3) DEFAULT now | |

## Migration (ในโฟลเดอร์ prisma/migrations)

| โฟลเดอร์ | หน้าที่ |
|---|---|
| 20261222100001_create_equipments_table | สร้างตารางเริ่มต้น |
| 20261222100002_add_asset_code | เพิ่ม assetCode ที่รับ NULL ได้ พร้อม Unique index |
| 20261222100003_backfill_asset_code | เติมรหัส EQ-0001, EQ-0002, ... ให้แถวเดิมทุกแถว (SQL เขียนเอง) |
| 20261222100004_make_asset_code_required | เปลี่ยนเป็น NOT NULL |

เหตุผลที่แบ่งเป็นสี่ขั้น: ถ้าเพิ่มคอลัมน์ NOT NULL + Unique ในครั้งเดียว ตารางที่มีข้อมูลอยู่แล้วจะเพิ่มไม่ได้ เพราะแถวเดิมไม่มีรหัส

## วิธีรัน

1. สร้างฐานข้อมูลและผู้ใช้ใน MySQL

   ```sql
   CREATE DATABASE equipments_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'eq_dev'@'127.0.0.1' IDENTIFIED BY 'CHANGE_ME';
   GRANT ALL PRIVILEGES ON equipments_db.* TO 'eq_dev'@'127.0.0.1';
   GRANT ALL PRIVILEGES ON `prisma_migrate_shadow_db%`.* TO 'eq_dev'@'127.0.0.1';
   ```

2. คัดลอก `.env.example` เป็น `.env` แล้วแก้รหัสผ่านให้ตรง
3. ติดตั้งและสร้างฐานข้อมูล

   ```bash
   npm install
   npx prisma generate
   npx prisma migrate dev
   npx prisma db seed
   npm run build
   npm run start
   ```

4. ทดสอบด้วยไฟล์ `equipments.http` (ส่วนขยาย REST Client ใน VS Code) หรือ curl

`prisma db seed` สั่งซ้ำได้ ข้อมูลไม่ซ้ำ เพราะใช้ id คงที่กับ upsert

## ปัญหาที่พบบ่อย

- **ขึ้น error ว่า pool timeout หรือรหัส 45028 ตอนเชื่อมต่อ:** MySQL 8 ขึ้นไปใช้การพิสูจน์ตัวตนแบบ caching_sha2_password ให้เติม `?allowPublicKeyRetrieval=true` ท้าย `DATABASE_URL` (ใช้เฉพาะเครื่องพัฒนา)
- **`nest build` ไม่ทำงานกับ TypeScript 7:** Nest CLI ต้องการ TypeScript เวอร์ชัน 6 โปรเจกต์นี้จึงใช้ `tsc` ตรง ๆ ผ่านคำสั่ง `npm run build`
- **`start:dev`** ต้องสั่ง `npm run build` ทุกครั้งที่แก้โค้ด สคริปต์นี้ build ให้หนึ่งครั้งแล้วเปิด `node --watch dist/main.js`

## สิ่งที่ทดสอบแล้ว

รันบน MySQL 9.7 และ Node 22 ด้วย Migration ทั้งสี่ขั้นเรียงกันบนตารางที่มีข้อมูลอยู่แล้ว 10 แถว (assetCode เติมครบและไม่ซ้ำ) และ seed สามรอบได้ 10 แถวเท่าเดิม ทดสอบ API ครบ 200, 201, 204, 400, 404, 409 ยืมพร้อมกัน 20 คำขอกับ stock 5 ได้สำเร็จ 5 ที่เหลือถูกปฏิเสธ และ stock ไม่ติดลบ ข้อมูลยังอยู่หลังรีสตาร์ต

สิ่งที่ยังไม่ได้ทดสอบ: คำสั่ง `prisma migrate dev` ดาวน์โหลดไบนารีของ Prisma ไม่ได้ในเครื่องที่ใช้ทดสอบ จึงเขียนไฟล์ SQL ตามรูปแบบที่ Prisma สร้างและรันด้วยมือ ถ้ารัน `migrate dev` แล้ว Prisma เสนอสร้าง Migration เพิ่ม แปลว่ามีส่วนที่ไม่ตรงกับ schema ให้ส่งข้อความมาตรวจ
