import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UsePipes,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { EquipmentsService } from './equipments.service.js';
import {
  createEquipmentSchema,
  idParamSchema,
  listQuerySchema,
  searchQuerySchema,
  updateEquipmentSchema,
} from './equipments.schema.js';
import type {
  CreateEquipmentDto,
  ListQuery,
  UpdateEquipmentDto,
} from './equipments.schema.js';

@Controller('equipments')
export class EquipmentsController {
  constructor(private readonly equipments: EquipmentsService) {}

  @Get()
  findAll(@Query(new ZodValidationPipe(listQuerySchema, 'query')) query: ListQuery) {
    return this.equipments.findAll(query);
  }

  // เส้นทาง search ต้องอยู่ก่อน :id ไม่เช่นนั้นคำว่า "search" จะถูกอ่านเป็น id
  @Get('search')
  search(
    @Query(new ZodValidationPipe(searchQuerySchema, 'query')) query: { q: string },
  ) {
    return this.equipments.search(query.q);
  }

  @Get(':id')
  findOne(@Param('id', new ZodValidationPipe(idParamSchema, 'id')) id: number) {
    return this.equipments.findOne(id);
  }

  @Post()
  create(@Body(new ZodValidationPipe(createEquipmentSchema)) dto: CreateEquipmentDto) {
    return this.equipments.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', new ZodValidationPipe(idParamSchema, 'id')) id: number,
    @Body(new ZodValidationPipe(updateEquipmentSchema)) dto: UpdateEquipmentDto,
  ) {
    return this.equipments.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', new ZodValidationPipe(idParamSchema, 'id')) id: number) {
    return this.equipments.remove(id);
  }

  @Post(':id/borrow')
  @HttpCode(200)
  borrow(@Param('id', new ZodValidationPipe(idParamSchema, 'id')) id: number) {
    return this.equipments.borrow(id);
  }
}
