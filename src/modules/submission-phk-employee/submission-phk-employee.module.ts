import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { hcEmployeeConfig } from 'src/config/hc-employee.config';
import { ServicesModule } from 'src/shared/services/services.module';
import { ApprovalSubmissionPhkModule } from '../approval-submission-phk/approval-submission-phk.module';
import { ApprovalSubmissionPhkService } from '../approval-submission-phk/approval-submission-phk.service';
import { ApprovalSubmissionPhk } from '../approval-submission-phk/entities/approval-submission-phk.entity';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { HcEmployeeModule } from '../hc-employee/hc-employee.module';
import { OffBoardingQuestion } from '../offboarding-question/entities/offboarding-question.entity';
import { OffboardingSubmissionInterviewDetail } from '../offboarding-submission-interview-detail/entities/offboarding-submission-interview-detail.entity';
import { OffboardingSubmissionInterviewEssay } from '../offboarding-submission-interview-essay/entities/offboarding-submission-interview-essay.entity';
import { OffboardingSubmissionInterviewEssayModule } from '../offboarding-submission-interview-essay/offboarding-submission-interview-essay.module';
import { OffboardingSubmissionInterviewEssayService } from '../offboarding-submission-interview-essay/offboarding-submission-interview-essay.service';
import { OffboardingSubmissionInterview } from '../offboarding-submission-interview/entities/offboarding-submission-interview.entity';
import { OffboardingSubmissionInterviewModule } from '../offboarding-submission-interview/offboarding-submission-interview.module';
import { OffboardingSubmissionInterviewService } from '../offboarding-submission-interview/offboarding-submission-interview.service';
import { SubmissionPhkResignation } from '../submission-phk-resignation/entities/submission-phk-resignation.entity';
import { SubmissionPhkResignationService } from '../submission-phk-resignation/submission-phk-resignation.service';
import { SubmissionPhkRetire } from '../submission-phk-retire/entities/submission-phk-retire.entity';
import { SubmissionPhkSick } from '../submission-phk-sick/entities/submission-phk-sick.entity';
import { SubmissionPhkSickService } from '../submission-phk-sick/submission-phk-sick.service';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import { SubmissionPhkEmployeeController } from './submission-phk-employee.controller';
import { SubmissionPhkEmployeeService } from './submission-phk-employee.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SubmissionPhk,
      OffboardingSubmissionInterview,
      OffboardingSubmissionInterviewEssay,
      OffboardingSubmissionInterviewDetail,
      Employee,
      SubmissionPhkResignation,
      SubmissionPhkSick,
      OffBoardingQuestion,
      SubmissionPhkRetire,
      ApprovalSubmissionPhk,
    ]),
    OffboardingSubmissionInterviewModule,
    OffboardingSubmissionInterviewEssayModule,
    HcEmployeeModule,
    ServicesModule,
    ApprovalSubmissionPhkModule,
    HttpModule.register(hcEmployeeConfig),
  ],
  controllers: [SubmissionPhkEmployeeController],
  providers: [
    SubmissionPhkEmployeeService,
    OffboardingSubmissionInterviewService,
    OffboardingSubmissionInterviewEssayService,
    EmployeeService,
    SubmissionPhkResignationService,
    SubmissionPhkSickService,
    ApprovalSubmissionPhkService,
  ],
  exports: [
    SubmissionPhkEmployeeService,
    OffboardingSubmissionInterviewService,
    OffboardingSubmissionInterviewEssayService,
    EmployeeService,
    SubmissionPhkResignationService,
    SubmissionPhkSickService,
  ],
})
export class SubmissionPhkEmployeeModule {}
