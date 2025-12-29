import { OffBoardingQuestionLikertScale } from 'src/modules/offboarding-question-likert-scale/entities/offboarding-question-likert-scale.entity';
import { OffBoardingQuestion } from 'src/modules/offboarding-question/entities/offboarding-question.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('offboarding_answer_likert_scale')
export class OffBoardingAnswerLikertScale {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  offboarding_question_id: string;

  @Column({ type: 'uuid' })
  offboarding_question_likert_scale_id: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  value: string;

  @ManyToOne(() => OffBoardingQuestion)
  @JoinColumn({ name: 'offboarding_question_id' })
  offboarding_question: OffBoardingQuestion;

  @ManyToOne(() => OffBoardingQuestionLikertScale)
  @JoinColumn({ name: 'offboarding_question_likert_scale_id' })
  offBoarding_question_likert_scale: OffBoardingQuestionLikertScale;
}
