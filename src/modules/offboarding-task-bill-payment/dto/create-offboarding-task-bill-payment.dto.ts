import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateOffboardingTaskBillPaymentDto {
  @ApiProperty({
    description: 'UUID of the related PHK submission',
    example: '9fa2b1f8-dc53-48f2-b66e-9f75bd6c0b2b',
  })
  submission_phk_id: string;

  @ApiProperty({ maxLength: 9 })
  @IsString()
  @IsNotEmpty()
  short_nik: string;

  @ApiProperty({ maxLength: 100 })
  @IsString()
  bill_type: string;

  @ApiProperty({ maxLength: 100 })
  bill_type_name: string;

  @ApiProperty({ maxLength: 255 })
  bill_type_code: string;

  @ApiProperty({ maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  payment_name: string;

  @ApiProperty({ maxLength: 100 })
  @IsNotEmpty()
  payment_total: string;

  @ApiProperty({ maxLength: 255 })
  repayment_method_name: string;

  @ApiProperty({ maxLength: 100 })
  repayment_method_code: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @IsString()
  payment_file?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsString()
  authority_payment_file?: boolean;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}
