import { OffBoardingAnswerLikertScale } from 'src/modules/offboarding-answer-likert-scale/entities/offboarding-answer-likert-scale.entity';
import { OffBoardingQuestion } from 'src/modules/offboarding-question/entities/offboarding-question.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('offboarding_question_likert_scale')
export class OffBoardingQuestionLikertScale {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  offboarding_question_id: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  question: string;

  @Column({ type: 'boolean', default: false })
  status: boolean;

  @ManyToOne(() => OffBoardingQuestion)
  @JoinColumn({ name: 'offboarding_question_id' })
  offboarding_question: OffBoardingQuestion;

  @OneToMany(
    () => OffBoardingAnswerLikertScale,
    (offboardingAnswerLikertScale) =>
      offboardingAnswerLikertScale.offBoarding_question_likert_scale,
    {},
  )
  offboarding_answer_likert_scale: OffBoardingAnswerLikertScale[];
}
