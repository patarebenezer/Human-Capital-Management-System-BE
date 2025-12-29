import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeCoupleService } from './employee-couple.service';
import { EmployeeCouple } from './entities/employee-couple.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeCouple])],
  controllers: [],
  providers: [EmployeeCoupleService],
  exports: [EmployeeCoupleService],
})
export class EmployeeCoupleModule {}
