import { OffBoardingAnswer } from 'src/modules/offboarding-answer/entities/offboarding-answer.entity';
import { OffBoardingQuestionGroup } from 'src/modules/offboarding-question-group/entities/offboarding-question-group.entity';
import { OffBoardingQuestionLikertScale } from 'src/modules/offboarding-question-likert-scale/entities/offboarding-question-likert-scale.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('offboarding_question')
export class OffBoardingQuestion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'offboarding_question_group_id' })
  offboarding_question_group_id: string;

  @Column({ type: 'varchar', length: 50 })
  type: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  question: string;

  @Column({ type: 'boolean', default: false })
  is_additional_question: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  additional_question_text: string;

  @ManyToOne(() => OffBoardingQuestionGroup)
  @JoinColumn({ name: 'offboarding_question_group_id' })
  offboarding_question_group: OffBoardingQuestionGroup;

  @OneToMany(
    () => OffBoardingAnswer,
    (offboardingAnswer) => offboardingAnswer.offboarding_question,
    {},
  )
  offboarding_answer: OffBoardingAnswer[];

  @OneToMany(
    () => OffBoardingQuestionLikertScale,
    (offboardingQuestionLikertScale) =>
      offboardingQuestionLikertScale.offboarding_question,
    {},
  )
  offboarding_question_likert_scale: OffBoardingQuestionLikertScale[];
}
