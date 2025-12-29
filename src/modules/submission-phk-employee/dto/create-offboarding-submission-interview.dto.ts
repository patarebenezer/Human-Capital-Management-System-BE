import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { StatusInterviewTypeSoal } from 'src/shared/utils/enum';
import { CreateOffboardingInterviewLikertScaleDto } from './create-offboarding-interview-likert-scale.dto';

export class CreateOffboardingSubmissionInterviewDto {
  @ValidateIf((obj) => obj.isUpdateOffboardingSubmissionInterview === true)
  @IsUUID()
  @IsNotEmpty()
  id?: string;

  @ApiProperty({ example: 'uuid-submission-phk-123' })
  @IsUUID()
  @IsOptional()
  submission_phk_id: string;

  @ApiProperty({ example: 'uuid-question-group-456' })
  @IsUUID()
  @IsOptional()
  offboarding_question_group_id: string;

  @ApiProperty({ example: 'uuid-question-789' })
  @IsUUID()
  offboarding_question_id: string;

  @ApiProperty({ example: 'uuid-answer-012' })
  @IsUUID()
  @IsOptional()
  offboarding_answer_id?: string;

  @ApiProperty({ example: 'SOAL_MC' })
  @IsString()
  interview_type: StatusInterviewTypeSoal;

  @ApiProperty({ example: 'I feel satisfied with the process.' })
  @IsString()
  @IsOptional()
  answer_of_question: string;

  @ApiProperty({ example: 'No further suggestions.', required: false })
  @IsString()
  @IsOptional()
  answer_of_additional_question?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateOffboardingInterviewLikertScaleDto)
  @Transform(({ value }) => {
    try {
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })
  offboarding_submission_interview_detail?: CreateOffboardingInterviewLikertScaleDto[];
}
