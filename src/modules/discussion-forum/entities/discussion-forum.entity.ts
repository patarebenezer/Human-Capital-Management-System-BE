import { DiscussionForumApprovalHistory } from 'src/modules/discussion-forum-approval-history/entities/discussion-forum-approval-history.entity';
import { DiscussionForumApproval } from 'src/modules/discussion-forum-approval/entities/discussion-forum-approval.entity';
import { ForumMinutes } from 'src/modules/discussion-forum-minutes/entities/forum-minutes.entity';
import { ForumMembers } from 'src/modules/discussion-forum/entities/forum-members.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import { Sanction } from 'src/modules/sanction/entities/sanction.entity';
import { DiscussionForumStatus, ForumLevel } from 'src/shared/utils/enum';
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
import { ForumRecommendation } from '../../discussion-forum-recommendation/entities/forum-recommendation.entity';
import { ForumEmployeeStatus } from './forum-employee-status.entity';

@Entity('discussion_forum')
export class DiscussionForum {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'date' })
  schedule_at: Date;

  @Column({ type: 'varchar' })
  schedule_time: string;

  @Column({
    type: 'enum',
    enum: ForumLevel,
    default: ForumLevel.CENTRAL,
  })
  level: ForumLevel;

  @Column({
    type: 'text',
    nullable: true,
  })
  address?: string;

  @Column({
    type: 'varchar',
    nullable: true,
  })
  invitation_file?: string;

  @Column({
    type: 'enum',
    enum: DiscussionForumStatus,
    default: DiscussionForumStatus.WAITING_SANCTIONS,
  })
  status: DiscussionForumStatus;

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

  @Column('uuid', { nullable: true })
  reference_forum_id: string;

  @OneToOne(() => DiscussionForum, { nullable: true })
  @JoinColumn({ name: 'reference_forum_id' })
  reference_forum?: DiscussionForum;

  @OneToMany(
    () => ForumMembers,
    (forumMembers) => forumMembers.discussion_forum,
  )
  forum_members: ForumMembers[];

  @OneToMany(() => EthicsLhpp, (lhpp) => lhpp.discussion_forum)
  lhpps: EthicsLhpp[];

  @OneToMany(
    () => ForumEmployeeStatus,
    (forumStatus) => forumStatus.discussion_forum,
  )
  employee_statuses: ForumEmployeeStatus[];

  @OneToMany(
    () => ForumRecommendation,
    (recommendation) => recommendation.discussion_forum,
  )
  recommendations: ForumRecommendation[];

  @OneToMany(
    () => DiscussionForumApproval,
    (approval) => approval.discussion_forum,
  )
  approvals: DiscussionForumApproval[];

  @OneToMany(
    () => ForumMinutes,
    (forumMinutes) => forumMinutes.discussion_forum,
  )
  forum_minutes: ForumMinutes[];

  @OneToMany(() => Sanction, (sanction) => sanction.discussion_forum)
  sanctions: Sanction[];

  @OneToMany(
    () => DiscussionForumApprovalHistory,
    (approvalHistory) => approvalHistory.discussion_forum,
  )
  approval_histories: DiscussionForumApprovalHistory[];
}
