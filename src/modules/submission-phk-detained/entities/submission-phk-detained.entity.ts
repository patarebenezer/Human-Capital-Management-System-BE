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

@Entity('submission_phk_detained')
export class SubmissionPhkDetained {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'submission_phk_id' })
  submissionPhkId: string;

  @OneToOne(
    () => SubmissionPhk,
    (submissionPhk) => submissionPhk.submissionPhkDetained,
  )
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'short_nik', type: 'varchar', length: 9 })
  shortNik: string;

  @Column({ name: 'case_number', nullable: true })
  caseNumber?: string;

  @Column({ name: 'court_institution', nullable: true })
  courtInstitution?: string;

  @Column({ name: 'judicial_institution', nullable: true })
  judicialInstitution?: string;

  @Column({ name: 'violation', nullable: true })
  violation?: string;

  @Column({ name: 'case_issued_at', nullable: true })
  caseIssuedAt?: Date;

  @Column({ name: 'detention_date', nullable: true })
  detentionDate?: Date;

  @Column({ name: 'penalty', nullable: true })
  penalty?: string;

  @Column({ name: 'indictment_letter', nullable: true })
  indictmentLetter?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
