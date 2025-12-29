import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateEmployeeAbsenDto {
  @ApiProperty()
  @IsString()
  shortNik: string;

  @ApiProperty()
  @IsString()
  leaderNik: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  longNik: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  primaryPhone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  leaderCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  leaderName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  jobCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  jobName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  positionCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  positionName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  personGradeCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  personGradeName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  jobGradeCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  jobGradeName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  corporateBandCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  corporateBandName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  organizationCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  organizationName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  officeTypeCode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  officeTypeName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  totalAbsen: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status: string;
}
