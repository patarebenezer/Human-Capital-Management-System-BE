import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeModule } from '../employee/employee.module';
import { SanctionApprovalHistoryModule } from '../sanction-approval-history/sanction-approval-history.module';
import { SanctionModule } from '../sanction/sanction.module';
import { SanctionApproval } from './entities/sanction-approval.entity';
import { SanctionApprovalController } from './sanction-approval.controller';
import { SanctionApprovalService } from './sanction-approval.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SanctionApproval]),
    EmployeeModule,
    SanctionModule,
    SanctionApprovalHistoryModule,
  ],
  controllers: [SanctionApprovalController],
  providers: [SanctionApprovalService],
})
export class SanctionApprovalModule {}
