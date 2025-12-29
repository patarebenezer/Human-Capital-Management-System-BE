import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeChildService } from './employee-child.service';
import { EmployeeChild } from './entities/employee-child.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeChild])],
  controllers: [],
  providers: [EmployeeChildService],
  exports: [EmployeeChildService],
})
export class EmployeeChildModule {}
