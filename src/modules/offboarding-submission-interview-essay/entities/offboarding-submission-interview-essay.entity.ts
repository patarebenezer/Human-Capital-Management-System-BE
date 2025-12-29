import { OffBoardingQuestionGroup } from 'src/modules/offboarding-question-group/entities/offboarding-question-group.entity';
import { OffBoardingQuestion } from 'src/modules/offboarding-question/entities/offboarding-question.entity';
import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('offboarding_submission_interview_essay')
export class OffboardingSubmissionInterviewEssay {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'submission_phk_id' })
  submission_phk_id: string;

  @Column({ type: 'uuid', name: 'offboarding_question_group_id' })
  offboarding_question_group_id: string;

  @Column({ type: 'uuid', name: 'offboarding_question_id', nullable: true })
  offboarding_question_id: string;

  @Column({ type: 'varchar' })
  answer_of_question: string;

  @Column({ type: 'varchar' })
  answer_of_additional_question: string;

  @ManyToOne(() => SubmissionPhk)
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({
    type: 'varchar',
    length: 50,
    name: 'interview_type',
    nullable: true,
  })
  interview_type?: string;

  @ManyToOne(() => OffBoardingQuestionGroup, { nullable: true })
  @JoinColumn({ name: 'offboarding_question_group_id' })
  offboarding_question_group: OffBoardingQuestionGroup;

  @ManyToOne(() => OffBoardingQuestion, { nullable: true })
  @JoinColumn({ name: 'offboarding_question_id' })
  offboarding_question: OffBoardingQuestion;
}
