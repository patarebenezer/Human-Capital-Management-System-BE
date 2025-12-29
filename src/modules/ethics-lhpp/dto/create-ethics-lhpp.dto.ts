import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { StatusApproval } from 'src/shared/utils/enum';
import { CreateEthicsEmployeeDto } from './create-ethics-employee.dto';

export class CreateEthicsLhppDto {
  @ApiProperty({ description: 'LHPP Code in UUID format' })
  @IsUUID()
  @IsNotEmpty()
  lhpp_code: string;

  @ApiProperty({ description: 'LHPP Number' })
  @IsString()
  @IsNotEmpty()
  lhpp_number: string;

  @ApiProperty({ description: 'Examining work unit' })
  @IsString()
  @IsNotEmpty()
  examining_work_unit: string;

  @ApiProperty({
    description: 'Status LHPP',
    enum: StatusApproval,
  })
  @IsEnum(StatusApproval)
  status: StatusApproval;

  @ApiProperty({ description: 'LHPP created by' })
  @IsString()
  @IsNotEmpty()
  created_by: string;

  @ApiProperty({ description: 'LHPP created date' })
  @IsDate()
  @IsNotEmpty()
  @Type(() => Date)
  created_date: Date;

  @ApiProperty({ description: 'LHPP updated by' })
  @IsString()
  @IsNotEmpty()
  updated_by: string;

  @ApiProperty({ description: 'LHPP updated date' })
  @IsDate()
  @IsNotEmpty()
  @Type(() => Date)
  updated_date: Date;

  @ApiProperty({ description: 'LHPP Version' })
  @IsString()
  @IsNotEmpty()
  version: string;

  @ApiProperty({ description: 'IAIS Case Category Code reference' })
  @IsNotEmpty()
  iais_case_code: string;

  @ApiProperty({ description: 'Notes' })
  @IsString()
  notes: string;

  @ApiProperty({ description: 'Impact' })
  @IsString()
  impact: string;

  @ApiProperty({ description: 'Examination basis' })
  @IsString()
  examination_basis: string;

  @ApiProperty({ description: 'Non-material loss' })
  @IsString()
  non_material_loss: string;

  @ApiProperty({ description: 'Potential material loss' })
  @IsNumber()
  potential_material_loss: number;

  @ApiProperty({ description: 'Actual material loss' })
  @IsNumber()
  actual_material_loss: number;

  @ApiProperty({ description: 'Conclusion' })
  @IsString()
  conclusion: string;

  @ApiProperty({ description: 'Audit activity code in UUID format' })
  @IsUUID()
  audit_activity_code: string;

  @ApiProperty({ description: 'Master case code' })
  @IsString()
  master_case_code: string;

  @ApiProperty({ description: 'Internal control chronology' })
  @IsString()
  internal_control_chronology: string;

  @ApiProperty({ description: 'Violation chronology' })
  @IsString()
  violation_chronology: string;

  @ApiProperty({ description: 'Audit procedures' })
  @IsString()
  audit_procedures: string;

  @ApiProperty({ description: 'Modus operandi' })
  @IsString()
  modus_operandi: string;

  @ApiProperty({ description: 'Motive' })
  @IsString()
  motive: string;

  @ApiProperty({ description: 'LHPP letter number' })
  @IsString()
  lhpp_letter_number: string;

  @ApiProperty({ description: 'Root cause' })
  @IsString()
  root_cause: string;

  @ApiProperty({ description: 'Audit end date' })
  @IsDate()
  @Type(() => Date)
  audit_end_date: Date;

  @ApiProperty({ description: 'Incident end date' })
  @IsDate()
  @Type(() => Date)
  incident_end_date: Date;

  @ApiProperty({ description: 'Audit start date' })
  @IsDate()
  @Type(() => Date)
  audit_start_date: Date;

  @ApiProperty({ description: 'Incident start date' })
  @IsDate()
  @Type(() => Date)
  incident_start_date: Date;

  @ApiProperty({ description: 'Settlement efforts' })
  @IsString()
  settlement_efforts: string;

  @ApiProperty({ description: 'Signature code of LHPP letter in UUID format' })
  @IsUUID()
  signature_letter_lhpp_code: string;

  @ApiProperty({ description: 'LHPP letter date' })
  @IsDate()
  @Type(() => Date)
  lhpp_letter_date: Date;

  @ApiProperty({ description: 'LHPP Impact' })
  @IsString()
  lhppi_impact: string;

  @ApiProperty({ description: 'LHPP Chronology' })
  @IsString()
  lhppi_chronology: string;

  @ApiProperty({ description: 'LHPP Root Cause' })
  @IsString()
  lhppi_root_cause: string;

  @ApiProperty({ description: 'LHPP Recommendations' })
  @IsString()
  lhppi_recommendations: string;

  @ApiProperty({ description: 'LHPPI letter number' })
  @IsString()
  lhppi_letter_number: string;

  @ApiProperty({ description: 'Quality review notes' })
  @IsString()
  quality_review_notes: string;

  @ApiProperty({ description: 'Technical review notes' })
  @IsString()
  technical_review_notes: string;

  @ApiPropertyOptional({ description: 'File loss details PDF' })
  @IsString()
  @IsOptional()
  file_loss_details_pdf?: string;

  @ApiPropertyOptional({ description: 'File loss details spreadsheet' })
  @IsString()
  @IsOptional()
  file_loss_details_spreadsheet?: string;

  @ApiProperty({ description: 'File name of loss details PDF' })
  @IsString()
  filename_detail_loss_pdf: string;

  @ApiProperty({ description: 'File name of loss details spreadsheet' })
  @IsString()
  filename_detail_loss_spreadsheet: string;

  @ApiPropertyOptional({ description: 'LHPP draft date' })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lhpp_draft_date?: Date;

  @ApiPropertyOptional({ description: 'LHPP quality approval date' })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lhpp_quality_approval_date?: Date;

  @ApiPropertyOptional({ description: 'LHPP technical approval date' })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lhpp_technical_approval_date?: Date;

  @ApiPropertyOptional({ description: 'LHPP submission date' })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lhpp_submission_date?: Date;

  @ApiProperty({
    type: [CreateEthicsEmployeeDto],
    description: 'LHPP Employees',
    required: true,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEthicsEmployeeDto)
  @ArrayMinSize(1)
  employees: CreateEthicsEmployeeDto[];
}
