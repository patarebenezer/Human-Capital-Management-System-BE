import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import {
  SubmissionPhkAbsenStageEnum,
  SubmissionPhkAbsenStatusEnum,
} from 'src/shared/utils/enum';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('submission_phk_absen')
@Unique('submission_phk_absen_short_nik_unique', ['shortNik'])
export class SubmissionPhkAbsen {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'short_nik', type: 'varchar', length: 20 })
  shortNik: string;

  @Column({ name: 'submission_phk_id', nullable: true })
  submissionPhkId?: string;

  @OneToOne(
    () => SubmissionPhk,
    (submissionPhk) => submissionPhk.submissionPhkAbsen,
    { nullable: true },
  )
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk?: SubmissionPhk;

  @Column({ name: 'leader_short_nik', type: 'varchar', length: 20 })
  leaderShortNik: string;

  @Column({ name: 'name', type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'email', type: 'varchar', length: 100 })
  email: string;

  @Column({ name: 'absent_count', type: 'int', default: 0 })
  absentCount: number;

  @Column({ nullable: true, name: 'absent_count_stage_1' })
  absentCountStage1?: number;

  @Column({ nullable: true, name: 'absent_count_stage_2' })
  absentCountStage2?: number;

  @Column({ nullable: true, name: 'absent_count_phk_submission' })
  absentCountPhkSubmission?: number;

  @Column({
    name: 'call_stage',
    type: 'enum',
    enum: SubmissionPhkAbsenStageEnum,
    default: SubmissionPhkAbsenStageEnum.STAGE_1,
  })
  callStage?: SubmissionPhkAbsenStageEnum;

  @Column({
    name: 'call_status',
    type: 'enum',
    enum: SubmissionPhkAbsenStatusEnum,
    default: SubmissionPhkAbsenStatusEnum.STAGE_1_PENDING,
  })
  callStatus?: SubmissionPhkAbsenStatusEnum;

  @Column({ name: 'employee_obligation', type: 'varchar', nullable: true })
  employeeObligation?: string;

  @Column({ name: 'stage_1_file_url', nullable: true })
  stage1FileUrl?: string;

  @Column({ name: 'stage_1_letter_date_release', type: 'date', nullable: true })
  stage1LetterDateRelease?: Date;

  @Column({ name: 'stage_2_file_url', nullable: true })
  stage2FileUrl?: string;

  @Column({ name: 'stage_2_letter_date_release', type: 'date', nullable: true })
  stage2LetterDateRelease?: Date;

  @Column({ name: 'phk_file_url', nullable: true })
  phkFileUrl?: string;

  @Column({ name: 'phk_letter_date_release', type: 'date', nullable: true })
  phkLetterDateRelease?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp' })
  deletedAt: Date;
}
