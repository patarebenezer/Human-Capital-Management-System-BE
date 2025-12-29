import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApprovalSubmissionPhkModule } from '../approval-submission-phk/approval-submission-phk.module';
import { SubmissionPhkResignation } from './entities/submission-phk-resignation.entity';
import { SubmissionPhkResignationController } from './submission-phk-resignation.controller';
import { SubmissionPhkResignationService } from './submission-phk-resignation.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SubmissionPhkResignation]),
    ApprovalSubmissionPhkModule,
  ],
  controllers: [SubmissionPhkResignationController],
  providers: [SubmissionPhkResignationService],
})
export class SubmissionPhkResignationModule {}
