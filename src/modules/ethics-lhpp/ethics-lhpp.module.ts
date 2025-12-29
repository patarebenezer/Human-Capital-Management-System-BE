import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaseCategories } from '../case-categories/entities/case-categories.entity';
import { EmployeeModule } from '../employee/employee.module';
import { Employee } from '../employee/entities/employee.entity';
import { SettingModule } from '../settings/setting.module';
import { EthicsLhpp } from './entities/ethics-lhpp.entity';
import { EthicsLhppController } from './ethics-lhpp.controller';
import { EthicsLhppService } from './ethics-lhpp.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([EthicsLhpp, CaseCategories, Employee]),
    forwardRef(() => EmployeeModule),
    SettingModule,
  ],
  controllers: [EthicsLhppController],
  providers: [EthicsLhppService],
  exports: [EthicsLhppService],
})
export class EthicsLhppModule {}
