import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';

export class CreateSubmissionPhkViolationDto {
  submissionPhkId: string;
  submissionPhk: SubmissionPhk;

  @ApiProperty()
  @IsString()
  shortNik: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  compensationDetermination?: string;
}
