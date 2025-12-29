import { HttpModule } from '@nestjs/axios';
import { forwardRef, Module } from '@nestjs/common';
import { hcEmployeeConfig } from 'src/config/hc-employee.config';
import { EmployeeModule } from '../employee/employee.module';
import { SanctionModule } from '../sanction/sanction.module';
import { SettingModule } from '../settings/setting.module';
import { HcEmployeeController } from './hc-employee.controller';
import { HcEmployeeService } from './hc-employee.service';

@Module({
  imports: [
    HttpModule.register(hcEmployeeConfig),
    SettingModule,
    forwardRef(() => EmployeeModule),
    forwardRef(() => SanctionModule),
  ],
  controllers: [HcEmployeeController],
  providers: [HcEmployeeService],
  exports: [HcEmployeeService],
})
export class HcEmployeeModule {}
