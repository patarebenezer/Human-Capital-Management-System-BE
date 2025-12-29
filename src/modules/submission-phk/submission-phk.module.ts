import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServicesModule } from 'src/shared/services/services.module';
import { ApprovalSubmissionPhkModule } from '../approval-submission-phk/approval-submission-phk.module';
import { ConfigApprovalLetterPhkModule } from '../config-approval-letter-phk/config-approval-letter-phk.module';
import { DraftSettingModule } from '../draft-settings/draft-settings.module';
import { EmployeeChildModule } from '../employee-child/employee-child.module';
import { EmployeeCoupleModule } from '../employee-couple/employee-couple.module';
import { EmployeeModule } from '../employee/employee.module';
import { HcEmployeeModule } from '../hc-employee/hc-employee.module';
import { HistorySubmissionPhkModule } from '../history-submission-phk/history-submission-phk.module';
import { OffBoardingTaskModule } from '../offboarding/offboarding-task.module';
import { SettingModule } from '../settings/setting.module';
import { SubmissionPhkAbsenModule } from '../submission-phk-absen/submission-phk-absen.module';
import { SubmissionPhkCourtModule } from '../submission-phk-criminal-court/submission-phk-criminal-court.module';
import { SubmissionPhkDetainedModule } from '../submission-phk-detained/submission-phk-detained.module';
import { SubmissionPhkDieModule } from '../submission-phk-die/submission-phk-die.module';
import { SubmissionPhkRetireModule } from '../submission-phk-retire/submission-phk-retire.module';
import { SubmissionPhkSickModule } from '../submission-phk-sick/submission-phk-sick.module';
import { SubmissionPhkViolationModule } from '../submission-phk-violation/submission-phk-violation.module';
import { TembusanModule } from '../tembusan/tembusan.module';
import { SubmissionPhk } from './entities/submission-phk.entity';
import { SubmissionPhkController } from './submission-phk.controller';
import { SubmissionPhkService } from './submission-phk.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SubmissionPhk]),
    ApprovalSubmissionPhkModule,
    SubmissionPhkDieModule,
    SubmissionPhkCourtModule,
    SubmissionPhkDetainedModule,
    SubmissionPhkViolationModule,
    forwardRef(() => SubmissionPhkAbsenModule),
    SubmissionPhkSickModule,
    SubmissionPhkRetireModule,
    ConfigApprovalLetterPhkModule,
    TembusanModule,
    EmployeeModule,
    EmployeeChildModule,
    EmployeeCoupleModule,
    HcEmployeeModule,
    ServicesModule,
    forwardRef(() => OffBoardingTaskModule),
    ConfigApprovalLetterPhkModule,
    SettingModule,
    HistorySubmissionPhkModule,
    DraftSettingModule,
  ],
  controllers: [SubmissionPhkController],
  providers: [SubmissionPhkService],
  exports: [SubmissionPhkService],
})
export class SubmissionPhkModule {}
