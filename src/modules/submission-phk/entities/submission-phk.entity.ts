import { ApprovalSubmissionPhk } from 'src/modules/approval-submission-phk/entities/approval-submission-phk.entity';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import { HistorySubmissionPhk } from 'src/modules/history-submission-phk/entities/history-submission-phk.entity';
import { OffboardingSubmissionInterviewEssay } from 'src/modules/offboarding-submission-interview-essay/entities/offboarding-submission-interview-essay.entity';
import { OffboardingSubmissionInterview } from 'src/modules/offboarding-submission-interview/entities/offboarding-submission-interview.entity';
import { SubmissionPhkAbsen } from 'src/modules/submission-phk-absen/entities/submission-phk-absen.entity';
import { SubmissionPhkCourt } from 'src/modules/submission-phk-criminal-court/entities/submission-phk-criminal-court.entity';
import { SubmissionPhkDetained } from 'src/modules/submission-phk-detained/entities/submission-phk-detained.entity';
import { SubmissionPhkDie } from 'src/modules/submission-phk-die/entities/submission-phk-die.entity';
import { SubmissionPhkResignation } from 'src/modules/submission-phk-resignation/entities/submission-phk-resignation.entity';
import { SubmissionPhkRetire } from 'src/modules/submission-phk-retire/entities/submission-phk-retire.entity';
import { SubmissionPhkSick } from 'src/modules/submission-phk-sick/entities/submission-phk-sick.entity';
import { SubmissionPhkViolation } from 'src/modules/submission-phk-violation/entities/submission-phk-violation.entity';
import { Distribution } from 'src/modules/tembusan/entities/tembusan.entity';
import {
  DraftStatus,
  PengajuEnum,
  SubmissionPhkStatus,
} from 'src/shared/utils/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('submission_phk')
export class SubmissionPhk {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'short_nik', type: 'varchar', length: 9 })
  short_nik: string;

  @Column({ name: 'leader_nik', type: 'varchar', length: 9 })
  leader_nik: string;

  @Column({ name: 'indirect_leader_nik', type: 'varchar', length: 9 })
  indirect_leader_nik: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar', nullable: false })
  job_grade_code: string;

  @Column({ type: 'varchar', nullable: false })
  corporate_band_code: string;

  @Column({ type: 'date', nullable: false })
  start_date: Date;

  @Column({ type: 'varchar' })
  submission_phk_type_code: string;

  @Column({ type: 'varchar' })
  submission_phk_type_name: string;

  @Column({ type: 'varchar' })
  submission_phk_category_code: string;

  @Column({ type: 'varchar' })
  submission_phk_category_name: string;

  @Column({ type: 'varchar', name: 'sk_phk_file', nullable: true })
  skPhkFile?: string;

  @Column({ name: 'evidence_file', type: 'varchar', nullable: true })
  evidenceFile?: string | null;

  @Column({ name: 'applicant' })
  applicant: PengajuEnum;

  @Column('enum', {
    name: 'submission_status',
    enum: SubmissionPhkStatus,
    enumName: 'submission_phk_status',
    nullable: true,
  })
  submissionStatus: SubmissionPhkStatus;

  @Column({ type: 'boolean', default: false })
  status: boolean;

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

  @Column({ name: 'letter_number', type: 'varchar' })
  letterNumber?: string;

  @Column({ type: 'varchar', nullable: true })
  region: string;

  @OneToOne(
    () => SubmissionPhkDie,
    (submissionPhkDie) => submissionPhkDie.submissionPhk,
  )
  submissionPhkDie: SubmissionPhkDie;

  @OneToOne(
    () => SubmissionPhkCourt,
    (submissionPhkCourt) => submissionPhkCourt.submissionPhk,
  )
  submissionPhkCourt: SubmissionPhkCourt;

  @OneToOne(
    () => SubmissionPhkViolation,
    (submissionPhkViolation) => submissionPhkViolation.submissionPhk,
  )
  submissionPhkViolation: SubmissionPhkViolation;

  @OneToOne(
    () => SubmissionPhkDetained,
    (submissionPhkDetained) => submissionPhkDetained.submissionPhk,
  )
  submissionPhkDetained: SubmissionPhkDetained;

  @OneToOne(
    () => SubmissionPhkAbsen,
    (submissionPhkAbsen) => submissionPhkAbsen.submissionPhk,
  )
  submissionPhkAbsen: SubmissionPhkAbsen;

  @OneToOne(
    () => SubmissionPhkResignation,
    (submissionPhkResignation) => submissionPhkResignation.submissionPhk,
  )
  submissionPhkResignation: SubmissionPhkResignation;

  @OneToOne(
    () => SubmissionPhkSick,
    (submissionPhkSick) => submissionPhkSick.submissionPhk,
  )
  submissionPhkSick: SubmissionPhkSick;

  @OneToOne(
    () => SubmissionPhkRetire,
    (submissionPhkRetire) => submissionPhkRetire.submissionPhk,
  )
  submissionPhkRetire: SubmissionPhkRetire;

  @OneToMany(
    () => ApprovalSubmissionPhk,
    (approvalSubmissionPhk) => approvalSubmissionPhk.submissionPhk,
  )
  approvalSubmissionPhk: ApprovalSubmissionPhk[];

  @OneToMany(() => Distribution, (distribution) => distribution.submissionPhk)
  distributions: Distribution[];

  ethicsLhpp: EthicsLhpp;

  @Column('enum', {
    name: 'draft_status',
    enum: DraftStatus,
    enumName: 'draft_status',
    nullable: true,
  })
  draft_status: DraftStatus;

  @OneToMany(
    () => OffboardingSubmissionInterview,
    (offboardingSubmissionInterview) =>
      offboardingSubmissionInterview.submissionPhk,
  )
  offboarding_submission_interview: OffboardingSubmissionInterview[];

  @OneToMany(
    () => OffboardingSubmissionInterviewEssay,
    (offboardingSubmissionInterviewEssay) =>
      offboardingSubmissionInterviewEssay.submissionPhk,
  )
  offboarding_submission_interview_essay: OffboardingSubmissionInterviewEssay[];
  @OneToMany(
    () => HistorySubmissionPhk,
    (historySubmissionPhk) => historySubmissionPhk.submissionPhk,
  )
  historySubmissionPhk: HistorySubmissionPhk[];

  @OneToOne(() => Employee, (employee) => employee.submissionPhk, {
    eager: false,
  })
  @JoinColumn({ name: 'short_nik', referencedColumnName: 'short_nik' })
  employee: Partial<Employee>;
}
