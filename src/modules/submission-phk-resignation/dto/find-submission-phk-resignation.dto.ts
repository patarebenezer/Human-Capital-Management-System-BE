import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateSubmissionPhkResignationDto } from './create-submission-phk-resignation.dto';

export class FindAllSubmissionPhkResignationDto {
  @IsOptional()
  @IsString()
  short_nik?: string;
}

export class FindOneSubmissionPhkResignationDto extends PartialType(
  CreateSubmissionPhkResignationDto,
) {}
