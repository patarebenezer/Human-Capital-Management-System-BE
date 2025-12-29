import { DiscussionForum } from 'src/modules/discussion-forum/entities/discussion-forum.entity';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import { SanctionApprovalHistory } from 'src/modules/sanction-approval-history/entities/sanction-approval-history.entity';
import { SanctionApproval } from 'src/modules/sanction-approval/entities/sanction-approval.entity';
import { SanctionStatus } from 'src/shared/utils/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('sanction')
export class Sanction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  comment: string;

  @Column({
    name: 'minutes_file_path',
    type: 'text',
    nullable: true,
  })
  minutes_file_path?: string;

  @Column({
    name: 'sanction_file_path',
    type: 'text',
    nullable: true,
  })
  sanction_file_path?: string;

  @Column({
    name: 'company_loss_file_path',
    type: 'text',
    nullable: true,
  })
  company_loss_file_path?: string;

  @Column({
    name: 'letter_number',
    type: 'text',
    nullable: true,
  })
  letter_number?: string;

  @Column({
    type: 'enum',
    enum: SanctionStatus,
    default: SanctionStatus.NOT_SUBMITTED,
  })
  status: SanctionStatus;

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

  @ManyToOne(() => Employee, (employee) => employee.sanctions)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @ManyToOne(() => EthicsLhpp, (ethicsLhpp) => ethicsLhpp.sanctions)
  @JoinColumn({ name: 'lhpp_id' })
  lhpp: EthicsLhpp;

  @ManyToOne(
    () => DiscussionForum,
    (discussionForum) => discussionForum.sanctions,
  )
  @JoinColumn({ name: 'discussion_forum_id' })
  discussion_forum: DiscussionForum;

  @OneToMany(
    () => SanctionApproval,
    (sanctionApproval) => sanctionApproval.sanction,
  )
  approvals: SanctionApproval[];

  @OneToMany(
    () => SanctionApprovalHistory,
    (sanctionApprovalHistory) => sanctionApprovalHistory.sanction,
  )
  approval_histories: SanctionApprovalHistory[];
}
