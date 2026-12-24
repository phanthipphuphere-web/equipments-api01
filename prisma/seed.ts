import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { equipments } from '../src/equipments/equipments.data.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });

try {
  // id คงที่ + upsert: สั่งซ้ำได้โดยไม่เกิดแถวซ้ำ และไม่ทับข้อมูลที่แก้ผ่าน API
  await prisma.$transaction(
    equipments.map((item) =>
      prisma.equipment.upsert({
        where: { id: item.id },
        create: { ...item, assetCode: `EQ-${String(item.id).padStart(4, '0')}` },
        update: {},
      }),
    ),
  );
  console.log('ข้อมูลตั้งต้นพร้อมแล้ว', equipments.length, 'รายการ');
} finally {
  await prisma.$disconnect();
}
