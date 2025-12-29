import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import { DearisReturnAssetsStatus } from 'src/shared/utils/enum';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('offboarding_task_return_assets')
export class OffboardingTaskReturnAssets {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column('uuid', { name: 'submission_phk_id', nullable: false })
  submission_phk_id: string;

  @ManyToOne(() => SubmissionPhk)
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'short_nik', type: 'varchar', length: 9, nullable: false })
  short_nik: string;

  @Column({ name: 'asset_name', type: 'varchar', length: 255, nullable: false })
  asset_name: string;

  @Column({ name: 'asset_type', type: 'varchar', length: 255, nullable: true })
  asset_type?: string;

  @Column({ type: 'date', nullable: true })
  date?: Date;

  @Column({ type: 'varchar', length: 50, nullable: true })
  status?: DearisReturnAssetsStatus;

  @Column({ type: 'varchar', length: 100, nullable: true })
  serial_number?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  specification?: string;

  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

  @Column({ type: 'date' })
  created_at: string;

  @Column({ type: 'date' })
  updated_at: string;
}
