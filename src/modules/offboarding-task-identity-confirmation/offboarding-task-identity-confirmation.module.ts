import { forwardRef, Module } from '@nestjs/common';
import { EmployeeChildModule } from '../employee-child/employee-child.module';
import { EmployeeCoupleModule } from '../employee-couple/employee-couple.module';
import { EmployeeModule } from '../employee/employee.module';
import { HcEmployeeModule } from '../hc-employee/hc-employee.module';
import { SubmissionPhkModule } from '../submission-phk/submission-phk.module';
import { OffboardingTaskIdentityConfirmationController } from './offboarding-task-identity-confirmation.controller';
import { OffboardingTaskIdentityConfirmationService } from './offboarding-task-identity-confirmation.service';

@Module({
  imports: [
    forwardRef(() => SubmissionPhkModule),
    EmployeeModule,
    EmployeeCoupleModule,
    EmployeeChildModule,
    HcEmployeeModule,
    EmployeeModule,
  ],
  controllers: [OffboardingTaskIdentityConfirmationController],
  providers: [OffboardingTaskIdentityConfirmationService],
  exports: [OffboardingTaskIdentityConfirmationService],
})
export class OffboardingTaskIdentityConfirmationModule {}
