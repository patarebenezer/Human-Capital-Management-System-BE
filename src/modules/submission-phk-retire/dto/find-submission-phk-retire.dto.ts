import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateSubmissionPhkRetireDto } from './create-submission-phk-retire.dto';

export class FindAllSubmissionPhkRetireDto {
  @IsOptional()
  @IsString()
  short_nik?: string;
}

export class FindOneSubmissionPhkRetireDto extends PartialType(
  CreateSubmissionPhkRetireDto,
) {}
