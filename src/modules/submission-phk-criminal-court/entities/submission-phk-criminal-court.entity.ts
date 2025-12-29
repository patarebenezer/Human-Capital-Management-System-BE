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

@Entity('submission_phk_court')
export class SubmissionPhkCourt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'submission_phk_id' })
  submissionPhkId: string;

  @OneToOne(
    () => SubmissionPhk,
    (submissionPhk) => submissionPhk.submissionPhkCourt,
  )
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'short_nik', type: 'varchar', length: 9 })
  shortNik: string;

  @Column({ name: 'case_number', nullable: true })
  caseNumber?: string;

  @Column({ name: 'case_issuer', nullable: true })
  caseIssuer?: string;

  @Column({ name: 'issued_date', nullable: true })
  issuedDate?: Date;

  @Column({ name: 'violation', type: 'varchar', nullable: true })
  violation?: string;

  @Column({ name: 'penalty', nullable: true })
  penalty?: string;

  @Column({ name: 'offboarding_task_file', nullable: true })
  offboardingTaskFile?: string;

  @Column({ name: 'indictment_letter', nullable: true })
  indictmentLetter?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
