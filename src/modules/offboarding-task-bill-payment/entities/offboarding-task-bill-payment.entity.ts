import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('offboarding_task_bill_payment')
export class OffboardingTaskBillPayment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid', { name: 'submission_phk_id', nullable: false })
  submission_phk_id: string;

  @ManyToOne(() => SubmissionPhk)
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'short_nik', type: 'varchar', length: 9, nullable: false })
  short_nik: string;

  @Column({
    name: 'bill_type_name',
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  bill_type_name: string;

  @Column({
    name: 'bill_type_code',
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  bill_type_code: string;

  @Column({
    name: 'payment_name',
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  payment_name: string;

  @Column({
    name: 'payment_total',
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  payment_total: string;

  @Column({
    name: 'repayment_method_name',
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  repayment_method_name: string;

  @Column({
    name: 'repayment_method_code',
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  repayment_method_code: string;

  @Column({
    name: 'payment_file',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  payment_file?: string | Express.Multer.File;

  @Column({
    name: 'authority_payment_file',
    type: 'boolean',
    nullable: true,
  })
  authority_payment_file?: boolean | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  status?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  comment?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  payment_number?: string;

  @Column({
    name: 'bill_type',
    type: 'varchar',
    length: 100,
  })
  bill_type: string;

  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

  @Column({ type: 'date' })
  created_at: string;

  @Column({ type: 'date' })
  updated_at: string;
}
