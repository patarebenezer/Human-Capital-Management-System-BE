import { forwardRef, Module } from '@nestjs/common';
import { EmployeeModule } from '../employee/employee.module';
import { OffboardingTaskBillPaymentModule } from '../offboarding-task-bill-payment/offboarding-task-bill-payment.module';
import { OffboardingTaskDcppDocumentModule } from '../offboarding-task-dcpp-document/offboarding-task-dcpp-document.module';
import { OffboardingTaskReturnAssetsModule } from '../offboarding-task-return-assets/offboarding-task-return-assets.module';
import { SubmissionPhkModule } from '../submission-phk/submission-phk.module';
import { OffBoardingTaskController } from './offboarding-task.controller';
import { OffBoardingTaskService } from './offboarding-task.service';

@Module({
  imports: [
    forwardRef(() => SubmissionPhkModule),
    EmployeeModule,
    OffboardingTaskBillPaymentModule,
    OffboardingTaskReturnAssetsModule,
    OffboardingTaskDcppDocumentModule,
  ],
  controllers: [OffBoardingTaskController],
  providers: [OffBoardingTaskService],
  exports: [OffBoardingTaskService],
})
export class OffBoardingTaskModule {}
