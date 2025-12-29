import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApprovalSubmissionPhkService } from './approval-submission-phk.service';
import { ApprovalSubmissionPhk } from './entities/approval-submission-phk.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ApprovalSubmissionPhk])],
  controllers: [],
  providers: [ApprovalSubmissionPhkService],
  exports: [ApprovalSubmissionPhkService],
})
export class ApprovalSubmissionPhkModule {}
