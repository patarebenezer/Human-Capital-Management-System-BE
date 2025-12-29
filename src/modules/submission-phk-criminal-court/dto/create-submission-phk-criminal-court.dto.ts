import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString } from 'class-validator';
import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';

export class CreateSubmissionPhkCourtDto {
  submissionPhkId?: string;

  submissionPhk?: SubmissionPhk;

  @ApiProperty()
  @IsString()
  shortNik: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  caseNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  caseIssuer?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  issuedDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  violation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  penalty?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  offboardingTaskFile?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  indictmentLetter?: string;
}
