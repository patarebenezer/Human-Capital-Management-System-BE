import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateOffboardingTaskBillPaymentDto } from './create-offboarding-task-bill-payment.dto';

export class FindAllOffboardingTaskBillPaymentDto {
  @IsOptional()
  @IsString()
  short_nik?: string;
}

export class FindOneOffboardingTaskBillPaymentDto extends PartialType(
  CreateOffboardingTaskBillPaymentDto,
) {}
