import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeAbsenController } from './employee-absen.controller';
import { EmployeeAbsenService } from './employee-absen.service';
import { EmployeeAbsen } from './entities/employee-absen.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeAbsen])],
  controllers: [EmployeeAbsenController],
  providers: [EmployeeAbsenService],
  exports: [EmployeeAbsenService],
})
export class EmployeeAbsenModule {}
