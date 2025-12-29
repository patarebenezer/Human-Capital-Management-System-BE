import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServicesModule } from 'src/shared/services/services.module';
import { AuthModule } from './auth/auth.module';
import { CaseCategoriesModule } from './case-categories/case-categories.module';
import { DiscussionForumApprovalHistoryModule } from './discussion-forum-approval-history/discussion-forum-approval-history.module';
import { DiscussionForumApprovalModule } from './discussion-forum-approval/discussion-forum-approval.module';
import { DiscussionForumMinutesModule } from './discussion-forum-minutes/discussion-forum-minutes.module';
import { DiscussionForumRecommendationModule } from './discussion-forum-recommendation/discussion-forum-recommendation.module';
import { DiscussionForumModule } from './discussion-forum/discussion-forum.module';
import { EmployeeAbsenModule } from './employee-absen/employee-absen.module';
import { EmployeeModule } from './employee/employee.module';
import { EthicsLhppModule } from './ethics-lhpp/ethics-lhpp.module';
import { FileModule } from './file/file.module';
import { HcEmployeeModule } from './hc-employee/hc-employee.module';
import { HistorySubmissionPhkModule } from './history-submission-phk/history-submission-phk.module';
import { LocationModule } from './location/location.module';
import { LookupModule } from './lookup/lookup.module';
import { OffBoardingAnswerLikertScaleModule } from './offboarding-answer-likert-scale/offboarding-answer-likert-scale.module';
import { OffBoardingAnswerModule } from './offboarding-answer/offboarding-answer.module';
import { OffboardingClaimsModule } from './offboarding-claims/offboarding-claims.module';
import { OffBoardingQuestionGroupModule } from './offboarding-question-group/offboarding-question-group.module';
import { OffBoardingQuestionLikertScaleModule } from './offboarding-question-likert-scale/offboarding-question-likert-scale.module';
import { OffBoardingQuestionModule } from './offboarding-question/offboarding-question.module';
import { OffboardingTaskBillPaymentModule } from './offboarding-task-bill-payment/offboarding-task-bill-payment.module';
import { OffboardingTaskDcppDocumentModule } from './offboarding-task-dcpp-document/offboarding-task-dcpp-document.module';
import { OffboardingTaskIdentityConfirmationModule } from './offboarding-task-identity-confirmation/offboarding-task-identity-confirmation.module';
import { OffboardingTaskReturnAssetsModule } from './offboarding-task-return-assets/offboarding-task-return-assets.module';
import { OffBoardingTaskModule } from './offboarding/offboarding-task.module';
import { ReturnAssetsModule } from './return-assets/return-assets.module';
import { RoleModule } from './role/role.module';
import { SanctionApprovalHistoryModule } from './sanction-approval-history/sanction-approval-history.module';
import { SanctionApprovalModule } from './sanction-approval/sanction-approval.module';
import { SanctionModule } from './sanction/sanction.module';
import { SchedulerModule } from './scheduler/scheduler.module';
import { SettingModule } from './settings/setting.module';
import { SubmissionPhkAbsenModule } from './submission-phk-absen/submission-phk-absen.module';
import { SubmissionPhkCourtModule } from './submission-phk-criminal-court/submission-phk-criminal-court.module';
import { SubmissionPhkDieModule } from './submission-phk-die/submission-phk-die.module';
import { SubmissionPhkEmployeeModule } from './submission-phk-employee/submission-phk-employee.module';
import { SubmissionPhkResignationModule } from './submission-phk-resignation/submission-phk-resignation.module';
import { SubmissionPhkRetireModule } from './submission-phk-retire/submission-phk-retire.module';
import { SubmissionPhkSickModule } from './submission-phk-sick/submission-phk-sick.module';
import { SubmissionPhkModule } from './submission-phk/submission-phk.module';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ServicesModule,
    LookupModule,
    RoleModule,
    OffBoardingTaskModule,
    OffBoardingAnswerModule,
    OffBoardingAnswerLikertScaleModule,
    OffBoardingQuestionModule,
    OffBoardingQuestionGroupModule,
    OffBoardingQuestionLikertScaleModule,
    OffboardingTaskBillPaymentModule,
    OffboardingTaskDcppDocumentModule,
    OffboardingTaskReturnAssetsModule,
    OffboardingTaskIdentityConfirmationModule,
    SubmissionPhkModule,
    SubmissionPhkResignationModule,
    SubmissionPhkRetireModule,
    SubmissionPhkSickModule,
    SubmissionPhkModule,
    SubmissionPhkAbsenModule,
    SubmissionPhkDieModule,
    SubmissionPhkCourtModule,
    SettingModule,
    EmployeeModule,
    EmployeeAbsenModule,
    HcEmployeeModule,
    SchedulerModule,
    SubmissionPhkResignationModule,
    EthicsLhppModule,
    DiscussionForumModule,
    DiscussionForumApprovalModule,
    DiscussionForumRecommendationModule,
    DiscussionForumMinutesModule,
    SubmissionPhkEmployeeModule,
    CaseCategoriesModule,
    RoleModule,
    CaseCategoriesModule,
    FileModule,
    LocationModule,
    AuthModule,
    HistorySubmissionPhkModule,
    SanctionModule,
    ReturnAssetsModule,
    SanctionApprovalModule,
    OffboardingClaimsModule,
    SanctionApprovalHistoryModule,
    DiscussionForumApprovalHistoryModule,
  ],
})
export class GlobalModule {}
