import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import { DraftStatus } from 'src/shared/utils/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('offboarding_task_dcpp_document')
export class OffboardingTaskDcppDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid', { name: 'submission_phk_id', nullable: false })
  submission_phk_id: string;

  @ManyToOne(() => SubmissionPhk)
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'short_nik', type: 'varchar', length: 9, nullable: false })
  short_nik: string;

  @Column({ type: 'varchar', length: 255 })
  sk_employee_candidate: string;

  @Column({ type: 'varchar', length: 255 })
  ktp: string;

  @Column({ type: 'varchar', length: 255 })
  taspen_participant_document: string;

  @Column({ type: 'varchar', length: 255 })
  child_birth_document: string;

  @Column({ type: 'varchar', length: 255 })
  personal_bank_document: string;

  @Column({ type: 'varchar', length: 255 })
  sk_position: string;

  @Column({ type: 'varchar', length: 255 })
  family_card_document: string;

  @Column({ type: 'varchar', length: 255 })
  marriage_document: string;

  @Column({ type: 'varchar', length: 255 })
  profile_image: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  status?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  comment?: string;

  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

  @Column('enum', {
    name: 'draft_status',
    enum: DraftStatus,
    enumName: 'draft_status',
    nullable: true,
  })
  draft_status: DraftStatus;

  @CreateDateColumn()
  created_at: string;

  @UpdateDateColumn()
  updated_at: string;
}
