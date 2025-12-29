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

@Entity('submission_phk_die')
export class SubmissionPhkDie {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'submission_phk_id' })
  submissionPhkId: string;

  @OneToOne(
    () => SubmissionPhk,
    (submissionPhk) => submissionPhk.submissionPhkDie,
  )
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'short_nik', type: 'varchar', length: 9 })
  shortNik: string;

  @Column({ name: 'date_of_death', nullable: true })
  dateOfDeath?: Date;

  @Column({ name: 'death_certificate_number', nullable: true })
  deathCertificateNumber?: string;

  @Column({ name: 'death_certificate_issuer', nullable: true })
  deathCertificateIssuer?: string;

  @Column({ name: 'issued_date', nullable: true })
  issueDate?: Date;

  @Column({ name: 'death_certificate_document', nullable: true })
  deathCertificateDocument?: string;

  @Column({ name: 'offboarding_task_file', nullable: true })
  offboardingTaskFile?: string;

  @Column({
    name: 'base_retirement_income_phdp',
    type: 'numeric',
    precision: 16,
    scale: 2,
    nullable: true,
    default: 0.0,
  })
  baseRetirementIncomePhdp?: number;

  @Column({ name: 'retirement_benefit_received_date', nullable: true })
  retirementBenefitReceivedDate?: Date;

  @Column({ name: 'retirement_benefit_received_by', nullable: true })
  retirementBenefitReceivedBy?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
