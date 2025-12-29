import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SanctionApprovalHistory } from './entities/sanction-approval-history.entity';
import { SanctionApprovalHistoryService } from './sanction-approval-history.service';

@Module({
  imports: [TypeOrmModule.forFeature([SanctionApprovalHistory])],
  providers: [SanctionApprovalHistoryService],
  exports: [SanctionApprovalHistoryService],
})
export class SanctionApprovalHistoryModule {}
