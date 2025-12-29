import { DiscussionForum } from 'src/modules/discussion-forum/entities/discussion-forum.entity';
import { ForumMembers } from 'src/modules/discussion-forum/entities/forum-members.entity';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import { StatusApproval } from 'src/shared/utils/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('discussion_forum_approval')
export class DiscussionForumApproval {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  discussion_forum_id: string;

  @ManyToOne(() => DiscussionForum, (forum) => forum.approvals)
  @JoinColumn({ name: 'discussion_forum_id' })
  discussion_forum: DiscussionForum;

  @Column({
    type: 'int',
    comment: 'Sequence number for the approval',
  })
  sequence: number;

  @Column({
    type: 'enum',
    enum: StatusApproval,
    default: StatusApproval.WAITING_APPROVAL,
  })
  status: StatusApproval;

  @Column({
    type: 'text',
    nullable: true,
  })
  comment: string;

  @Column({
    type: 'timestamp with time zone',
    nullable: true,
  })
  approved_at: Date;

  @ManyToOne(() => ForumMembers, (forumMembers) => forumMembers.forum_approvals)
  @JoinColumn({ name: 'forum_member_id' })
  forum_member: ForumMembers;

  @CreateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;

  @Column('uuid', { nullable: true })
  employee_id: string;

  @ManyToOne(() => Employee, (emp) => emp.forum_approvals)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column('uuid', { nullable: true })
  lhpp_id: string;

  @ManyToOne(() => EthicsLhpp, (lhpp) => lhpp.forum_approvals)
  @JoinColumn({ name: 'lhpp_id' })
  lhpp: EthicsLhpp;
}
