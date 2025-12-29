import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, IsString } from 'class-validator';
import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';

export class CreateSubmissionPhkDieDto {
  submissionPhkId?: string;

  submissionPhk?: SubmissionPhk;

  @ApiProperty()
  @IsString()
  shortNik: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateOfDeath?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deathCertificateNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deathCertificateIssuer?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  issueDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deathCertificateDocument?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  offboardingTaskFile?: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  baseRetirementIncomePhdp?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  retirementBenefitReceivedDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  retirementBenefitReceivedBy?: string;
}
