import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CreatedByDto } from '../dto/create-history-submission-phk.dto';

@Entity('history_submission_phk')
export class HistorySubmissionPhk {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'submission_phk_id' })
  submissionPhkId: string;

  @ManyToOne(
    () => SubmissionPhk,
    (submissionPhk) => submissionPhk.historySubmissionPhk,
  )
  @JoinColumn({ name: 'submission_phk_id' })
  submissionPhk: SubmissionPhk;

  @Column({ name: 'created_by', type: 'json' })
  createdBy: CreatedByDto;

  @Column({ name: 'status' })
  status: string;

  @Column({ name: 'comment' })
  comment: string;

  @Column({ name: 'created_at' })
  createdAt: Date;
}
