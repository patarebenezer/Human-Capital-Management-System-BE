import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApprovalSubmissionPhkModule } from '../approval-submission-phk/approval-submission-phk.module';
import { HcEmployeeModule } from '../hc-employee/hc-employee.module';
import { LookupModule } from '../lookup/lookup.module';
import { SubmissionPhkModule } from '../submission-phk/submission-phk.module';
import { SubmissionPhkAbsen } from './entities/submission-phk-absen.entity';
import { SubmissionPhkAbsenController } from './submission-phk-absen.controller';
import { SubmissionPhkAbsenService } from './submission-phk-absen.service';

@Module({
  imports: [
    LookupModule,
    TypeOrmModule.forFeature([SubmissionPhkAbsen]),
    forwardRef(() => SubmissionPhkModule),
    HcEmployeeModule,
    ApprovalSubmissionPhkModule,
  ],
  controllers: [SubmissionPhkAbsenController],
  providers: [SubmissionPhkAbsenService],
  exports: [SubmissionPhkAbsenService],
})
export class SubmissionPhkAbsenModule {}
