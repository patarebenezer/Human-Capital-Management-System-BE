import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  ValidateIf,
} from 'class-validator';
import { AnswerLikertScale } from 'src/shared/utils/enum';

export class CreateOffboardingInterviewLikertScaleDto {
  @ValidateIf(
    (obj) => obj.isUpdateOffboardingSubmissionInterviewLikertScale === true,
  )
  @IsUUID()
  @IsNotEmpty()
  id?: string;

  @ApiProperty()
  @IsUUID()
  @IsOptional()
  offboarding_submission_interview_id: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  offboarding_question_likert_scale_id: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  offboarding_answer_likert_scale_id: string;

  @ApiPropertyOptional()
  @IsEnum(AnswerLikertScale)
  answer_of_question: AnswerLikertScale;
}
