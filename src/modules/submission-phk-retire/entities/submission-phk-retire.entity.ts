import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('submission_phk_retire')
export class SubmissionPhkRetire {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid', { name: 'submission_phk_id', nullable: false })
  submission_phk_id: string;

  @OneToOne(() => SubmissionPhk)
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'short_nik', type: 'varchar', length: 9, nullable: false })
  short_nik: string;

  @Column({ type: 'varchar', nullable: true })
  offboarding_task_file: string;

  @Column({ nullable: true })
  phdp: number;

  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

  @CreateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'NOW()',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'NOW()',
  })
  updated_at: Date;
}
