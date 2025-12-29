import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsString,
  ValidateNested,
} from 'class-validator';
import { OffboardingSubmissionInterview } from 'src/modules/offboarding-submission-interview/entities/offboarding-submission-interview.entity';
import {
  AnswerLikertScale,
  DraftStatus,
  StatusInterviewTypeSoal,
} from 'src/shared/utils/enum';
import { CreateOffboardingSubmissionInterviewDto } from './create-offboarding-submission-interview.dto';

export class CreateSubmissionPhkEmployeeDto {
  @ApiProperty({ example: 'P82992' })
  @IsString()
  short_nik: string;

  @ApiProperty({ example: 'PHK_UNDUR_DIRI' })
  @IsString()
  submission_phk_type_code: string;

  @ApiProperty({ example: 'Mengundurkan Diri' })
  @IsString()
  submission_phk_type_name: string;

  @ApiProperty({
    example: 'DRAFT',
    enum: DraftStatus,
  })
  @IsEnum(DraftStatus)
  draft_status: DraftStatus;

  @ApiProperty({ example: '2025-06-01T00:00:00Z' })
  @IsDate()
  @Type(() => Date)
  start_date: Date;

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  statement_sick_file: string;

  @ApiProperty({
    required: false,
    type: [OffboardingSubmissionInterview],
    example: [
      {
        offboarding_question_group_id: 'example-uuid-question-group-001',
        offboarding_question_id: 'example-uuid-question-001',
        answer_of_question: 'This is an answer',
        answer_of_additional_question: 'Additional details',
        interview_type: StatusInterviewTypeSoal.INTERVIEW_TYPE_SOAL_ESSAY,
      },
      {
        offboarding_question_group_id: 'example-uuid-question-group-002',
        offboarding_question_id: 'example-uuid-question-002',
        offboarding_answer_id: 'example-uuid-answer-002',
        answer_of_question: 'Multiple choice answer',
        answer_of_additional_question: 'N/A',
        interview_type:
          StatusInterviewTypeSoal.INTERVIEW_TYPE_SOAL_MULTIPLE_CHOICE,
      },
      {
        offboarding_question_group_id: 'example-uuid-question-group-003',
        offboarding_question_id: 'example-uuid-question-003',
        answer_of_additional_question: 'N/A',
        interview_type:
          StatusInterviewTypeSoal.INTERVIEW_TYPE_SOAL_LIKERT_SCALE,
        offboarding_submission_interview_detail: [
          {
            offboarding_question_likert_scale_id:
              'example-uuid-question-likert-scale-001',
            offboarding_answer_likert_scale_id:
              'example-uuid-answer-likert-scale-001',
            answer_of_question: AnswerLikertScale.SANGAT_SETUJU,
          },
          {
            offboarding_question_likert_scale_id:
              'example-uuid-question-likert-scale-002',
            offboarding_answer_likert_scale_id:
              'example-uuid-answer-likert-scale-002',
            answer_of_question: AnswerLikertScale.SETUJU,
          },
          {
            offboarding_question_likert_scale_id:
              'example-uuid-question-likert-scale-003',
            offboarding_answer_likert_scale_id:
              'example-uuid-answer-likert-scale-003',
            answer_of_question: AnswerLikertScale.TIDAK_SETUJU,
          },
          {
            offboarding_question_likert_scale_id:
              'example-uuid-question-likert-scale-004',
            offboarding_answer_likert_scale_id:
              'example-uuid-answer-likert-scale-004',
            answer_of_question: AnswerLikertScale.SANGAT_TIDAK_SETUJU,
          },
        ],
      },
      {
        offboarding_question_group_id: 'example-uuid-question-group-003',
        offboarding_question_id: 'example-uuid-question-003',
        offboarding_answer_id: 'example-uuid-answer-003',
        answer_of_question: 'Soal Likert Scale',
        answer_of_additional_question: 'N/A',
        interview_type:
          StatusInterviewTypeSoal.INTERVIEW_TYPE_SOAL_MULTIPLE_SELECT,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOffboardingSubmissionInterviewDto)
  @Transform(({ value }) => {
    try {
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })
  offboarding_submission_interview: CreateOffboardingSubmissionInterviewDto[];
}
