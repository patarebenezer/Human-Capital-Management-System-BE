import { OffBoardingQuestion } from 'src/modules/offboarding-question/entities/offboarding-question.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity('offboarding_question_group')
export class OffBoardingQuestionGroup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255 })
  provisions: string;

  @Column({ type: 'boolean', default: false })
  status: boolean;

  @Column({ type: 'varchar', length: 6, nullable: true })
  sort: string | null;

  @OneToMany(
    () => OffBoardingQuestion,
    (offboardingQuestion) => offboardingQuestion.offboarding_question_group,
    {},
  )
  offboarding_question: OffBoardingQuestion[];
}
