import { Module } from '@nestjs/common';
import { EquipmentsModule } from './equipments/equipments.module.js';

@Module({ imports: [EquipmentsModule] })
export class AppModule {}
