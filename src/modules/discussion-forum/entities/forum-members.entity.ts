import { DiscussionForumApprovalHistory } from 'src/modules/discussion-forum-approval-history/entities/discussion-forum-approval-history.entity';
import { DiscussionForumApproval } from 'src/modules/discussion-forum-approval/entities/discussion-forum-approval.entity';
import { DiscussionForum } from 'src/modules/discussion-forum/entities/discussion-forum.entity';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import { ApproverPosition } from 'src/shared/utils/enum';
import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('forum_members')
export class ForumMembers {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'position',
    type: 'enum',
    enum: ApproverPosition,
    default: ApproverPosition.SECRETARY,
  })
  position?: ApproverPosition;

  @Column({ type: 'uuid', nullable: true })
  employee_id: string;

  @ManyToOne(() => Employee, (employee) => employee.forum_members)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ type: 'uuid', nullable: true })
  discussion_forum_id: string;

  @ManyToOne(() => DiscussionForum, (forum) => forum.forum_members)
  @JoinColumn({ name: 'discussion_forum_id' })
  discussion_forum: DiscussionForum;

  @OneToMany(
    () => DiscussionForumApproval,
    (forumApproval) => forumApproval.forum_member,
  )
  forum_approvals: DiscussionForumApproval[];

  @ManyToMany(() => EthicsLhpp, (lhpp) => lhpp.forum_members)
  @JoinTable({
    name: 'forum_member_lhpp',
    joinColumn: { name: 'forum_member_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'lhpp_id', referencedColumnName: 'id' },
  })
  lhpps: EthicsLhpp[];

  @Column({
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
  })
  joined_at: Date;

  @OneToMany(
    () => DiscussionForumApprovalHistory,
    (approvalHistory) => approvalHistory.forum_member,
  )
  forum_approval_histories: DiscussionForumApprovalHistory[];
}
