import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString } from 'class-validator';
import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';

export class CreateSubmissionPhkDetainedDto {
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
  courtInstitution?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  judicialInstitution?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  violation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  caseIssuedAt?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  detentionDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  penalty?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  indictmentLetter?: string;
}
