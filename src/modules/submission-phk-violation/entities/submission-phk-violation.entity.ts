import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('submission_phk_violation')
export class SubmissionPhkViolation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'submission_phk_id' })
  submissionPhkId: string;

  @OneToOne(
    () => SubmissionPhk,
    (submissionPhk) => submissionPhk.submissionPhkViolation,
  )
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'short_nik', type: 'varchar', length: 9 })
  shortNik: string;

  @Column({ name: 'compensation_determination', nullable: true })
  compensationDetermination?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
