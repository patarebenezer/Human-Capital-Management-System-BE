import { OffBoardingQuestion } from 'src/modules/offboarding-question/entities/offboarding-question.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('offboarding_answer')
export class OffBoardingAnswer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  offboarding_question_id: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  answer: string;

  @Column({ type: 'boolean', default: false })
  status: boolean;

  @ManyToOne(() => OffBoardingQuestion)
  @JoinColumn({ name: 'offboarding_question_id' })
  offboarding_question: OffBoardingQuestion;
}
