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
  @IsNotEmpty()
  billTypeName: string;

  @ApiProperty({ maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  billTypeCode: string;

  @ApiProperty({ maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  paymentName: string;

  @ApiProperty({ maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  paymentTotal: string;

  @ApiProperty({ maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  repaymentMethodName: string;

  @ApiProperty({ maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  repaymentMethodCode: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @IsString()
  paymentFile?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsString()
  authorityPaymentFile?: boolean;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}
