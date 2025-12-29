import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateEmployeeDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  short_nik: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  long_nik?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date_of_birth?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  person_grade_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  job_grade_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  job_grade_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  working_periode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branch_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branch_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  place_of_birth?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  start_work_date?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  last_position?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rw?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  province?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  postal_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bank_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bank_account_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bank_account_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  account_bank_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  heir_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  heir_relation_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  heir_date_of_birth?: Date;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  confirmed?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_deleted?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  file?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sk_phk_file?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  organization_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  organization_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  office_type_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  office_type_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  grade_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  grade_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  position_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  position_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  payroll_area_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  payroll_area_name?: string;
}
