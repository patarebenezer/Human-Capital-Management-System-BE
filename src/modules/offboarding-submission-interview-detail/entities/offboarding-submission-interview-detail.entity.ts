import { OffBoardingAnswerLikertScale } from 'src/modules/offboarding-answer-likert-scale/entities/offboarding-answer-likert-scale.entity';
import { OffBoardingQuestionLikertScale } from 'src/modules/offboarding-question-likert-scale/entities/offboarding-question-likert-scale.entity';
import { OffboardingSubmissionInterview } from 'src/modules/offboarding-submission-interview/entities/offboarding-submission-interview.entity';
import { AnswerLikertScale } from 'src/shared/utils/enum';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('offboarding_submission_interview_detail')
export class OffboardingSubmissionInterviewDetail {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'offboarding_submission_interview_id' })
  offboarding_submission_interview_id: string;

  @Column({ type: 'uuid', name: 'offboarding_question_likert_scale_id' })
  offboarding_question_likert_scale_id: string;

  @Column({ type: 'uuid', name: 'offboarding_answer_likert_scale_id' })
  offboarding_answer_likert_scale_id: string;

  @Column({
    type: 'enum',
    enum: AnswerLikertScale,
  })
  answer_of_question: AnswerLikertScale;

  @ManyToOne(() => OffboardingSubmissionInterview)
  @JoinColumn({ name: 'offboarding_submission_interview_id' })
  offboarding_submission_interview: OffboardingSubmissionInterview;

  @ManyToOne(() => OffBoardingQuestionLikertScale, { nullable: true })
  @JoinColumn({ name: 'offboarding_question_likert_scale_id' })
  offboarding_question_likert_scale: OffBoardingQuestionLikertScale;

  @ManyToOne(() => OffBoardingAnswerLikertScale, { nullable: true })
  @JoinColumn({ name: 'offboarding_answer_likert_scale_id' })
  offboarding_answer_likert_scale: OffBoardingAnswerLikertScale;
}
