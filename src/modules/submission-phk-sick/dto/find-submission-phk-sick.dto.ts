import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateSubmissionPhkSickDto } from './create-submission-phk-sick.dto';

export class FindAllSubmissionPhkSickDto {
  @IsOptional()
  @IsString()
  short_nik?: string;
}

export class FindOneSubmissionPhkSickDto extends PartialType(
  CreateSubmissionPhkSickDto,
) {}
