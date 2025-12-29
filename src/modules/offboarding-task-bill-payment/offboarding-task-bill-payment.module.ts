import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeModule } from '../employee/employee.module';
import { Employee } from '../employee/entities/employee.entity';
import { HcEmployeeModule } from '../hc-employee/hc-employee.module';
import { OffboardingClaims } from '../offboarding-claims/entities/offboarding-claims.entity';
import { OffboardingClaimsService } from '../offboarding-claims/offboarding-claims.service';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import { OffboardingTaskBillPayment } from './entities/offboarding-task-bill-payment.entity';
import { OffboardingTaskBillPaymentController } from './offboarding-task-bill-payment.controller';
import { OffboardingTaskBillPaymentService } from './offboarding-task-bill-payment.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OffboardingTaskBillPayment,
      Employee,
      SubmissionPhk,
      OffboardingTaskBillPayment,
      OffboardingClaims,
    ]),
    HttpModule,
    EmployeeModule,
    HcEmployeeModule,
  ],
  controllers: [OffboardingTaskBillPaymentController],
  providers: [OffboardingTaskBillPaymentService, OffboardingClaimsService],
  exports: [OffboardingTaskBillPaymentService],
})
export class OffboardingTaskBillPaymentModule {}
