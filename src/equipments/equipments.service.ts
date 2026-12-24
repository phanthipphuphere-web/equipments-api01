import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import type { Equipment } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateEquipmentDto,
  ListQuery,
  UpdateEquipmentDto,
} from './equipments.schema.js';

// แปลง Decimal ของ Prisma เป็น number ตามสัญญา JSON ของ API (price เป็นตัวเลขเสมอ)
const toView = (e: Equipment) => ({ ...e, pricePerDay: e.pricePerDay.toNumber() });

@Injectable()
export class EquipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page, limit, category }: ListQuery) {
    const where: Prisma.EquipmentWhereInput = category ? { category } : {};
    const [items, total] = await Promise.all([
      this.prisma.equipment.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.equipment.count({ where }),
    ]);
    return {
      data: items.map(toView),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async search(q: string) {
    const items = await this.prisma.equipment.findMany({
      where: { OR: [{ name: { contains: q } }, { assetCode: { contains: q } }] },
      orderBy: { id: 'asc' },
    });
    return { data: items.map(toView) };
  }

  async findOne(id: number) {
    const item = await this.prisma.equipment.findUnique({ where: { id } });
    if (!item) throw this.notFound(id);
    return toView(item);
  }

  async create(dto: CreateEquipmentDto) {
    try {
      return toView(await this.prisma.equipment.create({ data: dto }));
    } catch (error) {
      throw this.toHttpError(error, undefined);
    }
  }

  async update(id: number, dto: UpdateEquipmentDto) {
    try {
      return toView(await this.prisma.equipment.update({ where: { id }, data: dto }));
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async remove(id: number) {
    try {
      await this.prisma.equipment.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  // ยืมอุปกรณ์: ลด stock ทีละหนึ่ง ด้วยคำสั่งเดียวที่มีเงื่อนไข stock > 0
  // ถ้ามีคำขอพร้อมกันหลายคำขอ MySQL จะล็อกแถวและลดได้ครั้งละหนึ่งคำขอเท่านั้น stock จึงไม่ติดลบ
  async borrow(id: number) {
    const { count } = await this.prisma.equipment.updateMany({
      where: { id, stock: { gt: 0 } },
      data: { stock: { decrement: 1 } },
    });
    if (count === 0) {
      const exists = await this.prisma.equipment.findUnique({ where: { id } });
      if (!exists) throw this.notFound(id);
      throw new BadRequestException({
        statusCode: 400,
        message: 'อุปกรณ์ชิ้นนี้หมดสต็อก ไม่สามารถยืมได้',
        errors: [{ field: 'stock', message: 'stock เป็นศูนย์' }],
      });
    }
    return this.findOne(id);
  }

  private notFound(id: number) {
    return new NotFoundException({
      statusCode: 404,
      message: `ไม่พบอุปกรณ์ที่มี id ${id}`,
    });
  }

  // แปลงรหัสข้อผิดพลาดของ Prisma เป็นรูปแบบคำตอบของรายวิชา (ชั้นที่สองที่ฐานข้อมูล)
  private toHttpError(error: unknown, id: number | undefined): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return new ConflictException({
          statusCode: 409,
          message: 'ข้อมูลซ้ำกับที่มีอยู่แล้ว',
          errors: [{ field: 'assetCode', message: 'รหัสครุภัณฑ์นี้ถูกใช้ไปแล้ว' }],
        });
      }
      if (error.code === 'P2025' && id !== undefined) return this.notFound(id);
      if (error.code === 'P2000') {
        return new BadRequestException({
          statusCode: 400,
          message: 'ค่าที่ส่งมายาวเกินความยาวของคอลัมน์',
          errors: [{ field: 'body', message: 'ข้อความยาวเกินที่กำหนด' }],
        });
      }
    }
    return error;
  }
}
