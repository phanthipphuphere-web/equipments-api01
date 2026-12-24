import { z } from 'zod';

// จำนวนเงิน: ตัวเลข ไม่ติดลบ ทศนิยมไม่เกินสองตำแหน่ง
const money = z
  .number({ error: 'ต้องเป็นตัวเลข' })
  .min(0, 'ต้องไม่ติดลบ')
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, {
    message: 'ทศนิยมไม่เกินสองตำแหน่ง',
  });

export const createEquipmentSchema = z.strictObject({
  name: z
    .string({ error: 'ต้องเป็นข้อความ' })
    .trim()
    .min(1, 'ห้ามว่าง')
    .max(120, 'ยาวไม่เกิน 120 อักขระ'),
  assetCode: z
    .string({ error: 'ต้องเป็นข้อความ' })
    .trim()
    .min(1, 'ห้ามว่าง')
    .max(20, 'ยาวไม่เกิน 20 อักขระ'),
  category: z
    .string({ error: 'ต้องเป็นข้อความ' })
    .trim()
    .min(1, 'ห้ามว่าง')
    .max(30, 'ยาวไม่เกิน 30 อักขระ'),
  pricePerDay: money,
  stock: z
    .number({ error: 'ต้องเป็นตัวเลข' })
    .int('ต้องเป็นจำนวนเต็ม')
    .min(0, 'ต้องไม่ติดลบ'),
});

export const updateEquipmentSchema = createEquipmentSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, {
    message: 'ต้องส่งอย่างน้อยหนึ่งเขตข้อมูล',
  });

export const idParamSchema = z.coerce
  .number({ error: 'ต้องเป็นจำนวนเต็มบวก' })
  .int('ต้องเป็นจำนวนเต็มบวก')
  .min(1, 'ต้องเป็นจำนวนเต็มบวก');

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  category: z.string().trim().min(1).max(30).optional(),
});

export const searchQuerySchema = z.object({
  q: z.string({ error: 'ต้องระบุคำค้น' }).trim().min(1, 'ห้ามว่าง').max(120),
});

export type CreateEquipmentDto = z.infer<typeof createEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof updateEquipmentSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
