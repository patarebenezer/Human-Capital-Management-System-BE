import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';

export class UpdateTembusanDto {
  id: string;
  submissionPhkId?: string;

  submissionPhk?: SubmissionPhk;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  positionName?: string;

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
  district?: string;
}
