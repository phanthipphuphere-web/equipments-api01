import { BadRequestException, PipeTransform } from '@nestjs/common';
import type { ZodType } from 'zod';

// ตรวจรูปแบบคำขอที่ขอบระบบ (ชั้นแรก) แล้วตอบ 400 ตามรูปแบบของรายวิชา
export class ZodValidationPipe implements PipeTransform {
  constructor(
    private readonly schema: ZodType,
    private readonly fallbackField = 'body',
  ) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value);
    if (result.success) return result.data;
    throw new BadRequestException({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
      errors: result.error.issues.map((issue) => ({
        field: issue.path.length ? issue.path.join('.') : this.fallbackField,
        message: issue.message,
      })),
    });
  }
}
