import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsUUID } from 'class-validator';
import { OffBoardingAnswerLikertScale } from 'src/modules/offboarding-answer-likert-scale/entities/offboarding-answer-likert-scale.entity';
import { OffBoardingQuestionLikertScale } from 'src/modules/offboarding-question-likert-scale/entities/offboarding-question-likert-scale.entity';
import { OffboardingSubmissionInterview } from 'src/modules/offboarding-submission-interview/entities/offboarding-submission-interview.entity';
import { AnswerLikertScale } from 'src/shared/utils/enum';
import { JoinColumn, ManyToOne } from 'typeorm';

export class CreateOffboardingSubmissionInterviewDetailDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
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

  @ManyToOne(() => OffboardingSubmissionInterview)
  @JoinColumn({ name: 'offboarding_submission_interview_id' })
  offboardingSubmissionInterview: OffboardingSubmissionInterview;

  @ManyToOne(() => OffBoardingQuestionLikertScale)
  @JoinColumn({ name: 'offboarding_question_likert_scale_id' })
  offBoardingQuestionLikertScale: OffBoardingQuestionLikertScale;

  @ManyToOne(() => OffBoardingAnswerLikertScale)
  @JoinColumn({ name: 'offboarding_answer_likert_scale_id' })
  offBoardingAnswerLikertScale: OffBoardingAnswerLikertScale;
}
