import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('approval_submission_phk')
export class ApprovalSubmissionPhk {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'submission_phk_id' })
  submissionPhkId: string;

  @ManyToOne(
    () => SubmissionPhk,
    (submissionPhk) => submissionPhk.approvalSubmissionPhk,
  )
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'short_nik', type: 'varchar', length: 9 })
  shortNik: string;

  @Column({ name: 'is_approved', nullable: true })
  isApproved?: boolean;

  @Column({ name: 'position_code', nullable: true })
  positionCode: string;

  @Column({ name: 'comment', nullable: true })
  comment: string;

  @Column({ name: 'sequence_number', nullable: true })
  sequenceNumber: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
