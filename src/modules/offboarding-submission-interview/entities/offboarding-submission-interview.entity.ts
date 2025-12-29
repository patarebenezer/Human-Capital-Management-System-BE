import { OffBoardingAnswer } from 'src/modules/offboarding-answer/entities/offboarding-answer.entity';
import { OffBoardingQuestionGroup } from 'src/modules/offboarding-question-group/entities/offboarding-question-group.entity';
import { OffBoardingQuestion } from 'src/modules/offboarding-question/entities/offboarding-question.entity';
import { OffboardingSubmissionInterviewDetail } from 'src/modules/offboarding-submission-interview-detail/entities/offboarding-submission-interview-detail.entity';
import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('offboarding_submission_interview')
export class OffboardingSubmissionInterview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'submission_phk_id' })
  submission_phk_id: string;

  @Column({ type: 'uuid', name: 'offboarding_question_group_id' })
  offboarding_question_group_id: string;

  @Column({ type: 'uuid', name: 'offboarding_question_id', nullable: true })
  offboarding_question_id: string;

  @Column({ type: 'uuid', name: 'offboarding_answer_id', nullable: true })
  offboarding_answer_id?: string;

  @Column({
    type: 'varchar',
    length: 50,
    name: 'interview_type',
    nullable: true,
  })
  interview_type: string;

  @Column({
    type: 'varchar',
    length: 255,
    name: 'answer_of_question',
    nullable: true,
  })
  answer_of_question: string;

  @Column({
    type: 'varchar',
    length: 255,
    name: 'answer_of_additional_question',
    nullable: true,
  })
  answer_of_additional_question?: string;

  @ManyToOne(() => SubmissionPhk)
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @ManyToOne(() => OffBoardingQuestionGroup, { nullable: true })
  @JoinColumn({ name: 'offboarding_question_group_id' })
  offboarding_question_group: OffBoardingQuestionGroup;

  @ManyToOne(() => OffBoardingQuestion, { nullable: true })
  @JoinColumn({ name: 'offboarding_question_id' })
  offboarding_question: OffBoardingQuestion;

  @ManyToOne(() => OffBoardingAnswer, { nullable: true })
  @JoinColumn({ name: 'offboarding_answer_id' })
  offboarding_answer: OffBoardingAnswer;

  @OneToMany(
    () => OffboardingSubmissionInterviewDetail,
    (offboardingSubmissionInterviewDetail) =>
      offboardingSubmissionInterviewDetail.offboarding_submission_interview,
  )
  offboarding_submission_interview_detail: OffboardingSubmissionInterviewDetail[];
}
