import { CaseCategories } from 'src/modules/case-categories/entities/case-categories.entity';
import { DiscussionForumApprovalHistory } from 'src/modules/discussion-forum-approval-history/entities/discussion-forum-approval-history.entity';
import { DiscussionForumApproval } from 'src/modules/discussion-forum-approval/entities/discussion-forum-approval.entity';
import { ForumMinutes } from 'src/modules/discussion-forum-minutes/entities/forum-minutes.entity';
import { ForumRecommendation } from 'src/modules/discussion-forum-recommendation/entities/forum-recommendation.entity';
import { DiscussionForum } from 'src/modules/discussion-forum/entities/discussion-forum.entity';
import { ForumEmployeeStatus } from 'src/modules/discussion-forum/entities/forum-employee-status.entity';
import { ForumMembers } from 'src/modules/discussion-forum/entities/forum-members.entity';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { Sanction } from 'src/modules/sanction/entities/sanction.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('ethics_lhpp')
export class EthicsLhpp {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  lhpp_code: string;

  @Column({ type: 'varchar', length: 50 })
  lhpp_number: string;

  @Column({ type: 'varchar' })
  examining_work_unit: string;

  @Column({ type: 'varchar', length: 100 })
  status: string;

  @Column({ type: 'varchar', length: 50 })
  created_by: string;

  @CreateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'NOW()',
  })
  created_date: Date;

  @Column({ type: 'varchar', length: 50 })
  updated_by: string;

  @UpdateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'NOW()',
  })
  updated_date: Date;

  @Column({ type: 'varchar' })
  version: string;

  @Column('uuid')
  case_category_id: string;

  @ManyToOne(() => CaseCategories, (caseCategory) => caseCategory.lhpps)
  @JoinColumn({ name: 'case_category_id' })
  case_category: CaseCategories;

  @Column({ type: 'varchar' })
  notes: string;

  @Column({ type: 'varchar' })
  impact: string;

  @Column({ type: 'varchar' })
  examination_basis: string;

  @Column({ type: 'varchar' })
  non_material_loss: string;

  @Column({ type: 'decimal' })
  potential_material_loss: number;

  @Column({ type: 'decimal' })
  actual_material_loss: number;

  @Column({ type: 'varchar' })
  conclusion: string;

  @Column('uuid')
  audit_activity_code: string;

  @Column({ type: 'varchar' })
  master_case_code: string;

  @Column({ type: 'varchar' })
  internal_control_chronology: string;

  @Column({ type: 'varchar' })
  violation_chronology: string;

  @Column({ type: 'varchar' })
  audit_procedures: string;

  @Column({ type: 'varchar' })
  modus_operandi: string;

  @Column({ type: 'varchar' })
  motive: string;

  @Column({ type: 'varchar' })
  lhpp_letter_number: string;

  @Column({ type: 'varchar' })
  root_cause: string;

  @Column({ type: 'timestamp with time zone' })
  audit_end_date: Date;

  @Column({ type: 'timestamp with time zone' })
  incident_end_date: Date;

  @Column({ type: 'timestamp with time zone' })
  audit_start_date: Date;

  @Column({ type: 'timestamp with time zone' })
  incident_start_date: Date;

  @Column({ type: 'varchar' })
  settlement_efforts: string;

  @Column('uuid')
  signature_letter_lhpp_code: string;

  @Column({ type: 'timestamp with time zone' })
  lhpp_letter_date: Date;

  @Column({ type: 'varchar' })
  lhppi_impact: string;

  @Column({ type: 'varchar' })
  lhppi_chronology: string;

  @Column({ type: 'varchar' })
  lhppi_root_cause: string;

  @Column({ type: 'varchar' })
  lhppi_recommendations: string;

  @Column({ type: 'varchar' })
  lhppi_letter_number: string;

  @Column({ type: 'varchar' })
  quality_review_notes: string;

  @Column({ type: 'varchar' })
  technical_review_notes: string;

  @Column({ type: 'varchar', nullable: true })
  file_loss_details_pdf: string;

  @Column({ type: 'varchar', nullable: true })
  file_loss_details_spreadsheet: string;

  @Column({ type: 'varchar' })
  filename_detail_loss_pdf: string;

  @Column({ type: 'varchar' })
  filename_detail_loss_spreadsheet: string;

  @Column({ type: 'timestamp with time zone', nullable: true })
  lhpp_draft_date: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  lhpp_quality_approval_date: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  lhpp_technical_approval_date: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  lhpp_submission_date: Date;

  @ManyToMany(() => Employee, (employee) => employee.lhpps)
  employees: Employee[];

  @Column('uuid', { nullable: true })
  discussion_forum_id: string;

  @ManyToOne(() => DiscussionForum, (forum) => forum.lhpps)
  @JoinColumn({ name: 'discussion_forum_id' })
  discussion_forum: DiscussionForum;

  @OneToMany(() => ForumEmployeeStatus, (employeeStatus) => employeeStatus.lhpp)
  forum_employee_statuses: ForumEmployeeStatus[];

  @OneToMany(() => ForumRecommendation, (recommendation) => recommendation.lhpp)
  forum_recommendations: ForumRecommendation[];

  @OneToMany(
    () => DiscussionForumApproval,
    (forumApproval) => forumApproval.lhpp,
  )
  forum_approvals: DiscussionForumApproval[];

  @ManyToMany(() => ForumMembers, (forumMember) => forumMember.lhpps)
  @JoinTable({
    name: 'forum_member_lhpp',
    joinColumn: { name: 'lhpp_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'forum_member_id', referencedColumnName: 'id' },
  })
  forum_members: ForumMembers[];

  @OneToMany(() => ForumMinutes, (forumMinutes) => forumMinutes.lhpp)
  forum_minutes: ForumMinutes[];

  @OneToMany(() => Sanction, (sanction) => sanction.lhpp)
  sanctions: Sanction[];

  @OneToMany(
    () => DiscussionForumApprovalHistory,
    (approvalHistory) => approvalHistory.lhpp,
  )
  forum_approval_histories: DiscussionForumApprovalHistory[];
}
