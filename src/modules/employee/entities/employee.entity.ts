import { DiscussionForumApprovalHistory } from 'src/modules/discussion-forum-approval-history/entities/discussion-forum-approval-history.entity';
import { DiscussionForumApproval } from 'src/modules/discussion-forum-approval/entities/discussion-forum-approval.entity';
import { ForumMinutes } from 'src/modules/discussion-forum-minutes/entities/forum-minutes.entity';
import { ForumRecommendation } from 'src/modules/discussion-forum-recommendation/entities/forum-recommendation.entity';
import { ForumEmployeeStatus } from 'src/modules/discussion-forum/entities/forum-employee-status.entity';
import { ForumMembers } from 'src/modules/discussion-forum/entities/forum-members.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import { SanctionApprovalHistory } from 'src/modules/sanction-approval-history/entities/sanction-approval-history.entity';
import { SanctionApproval } from 'src/modules/sanction-approval/entities/sanction-approval.entity';
import { Sanction } from 'src/modules/sanction/entities/sanction.entity';
import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('employee')
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('UQ_employee_short_nik', { unique: true })
  @Column({ name: 'short_nik', type: 'varchar', length: 9 })
  short_nik: string;

  @Column({ name: 'long_nik', type: 'varchar', nullable: true })
  long_nik: string;

  @Column({ name: 'name', type: 'varchar', nullable: true })
  name?: string;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  date_of_birth?: Date;

  @Column({ name: 'person_grade_name', type: 'varchar', nullable: true })
  person_grade_name?: string;

  @Column({ name: 'job_grade_code', type: 'varchar', nullable: true })
  job_grade_code?: string;

  @Column({ name: 'job_grade_name', type: 'varchar', nullable: true })
  job_grade_name?: string;

  @Column({ name: 'working_periode', type: 'varchar', nullable: true })
  working_periode?: string;

  @Column({ name: 'branch_code', type: 'varchar', nullable: true })
  branch_code?: string;

  @Column({ name: 'branch_name', type: 'varchar', nullable: true })
  branch_name?: string;

  @Column({ name: 'place_of_birth', type: 'varchar', nullable: true })
  place_of_birth?: string;

  @Column({ name: 'start_work_date', type: 'date', nullable: true })
  start_work_date?: Date;

  @Column({ name: 'last_position', type: 'varchar', nullable: true })
  last_position?: string;

  @Column({ name: 'rt', type: 'varchar', nullable: true })
  rt?: string;

  @Column({ name: 'rw', type: 'varchar', nullable: true })
  rw?: string;

  @Column({ name: 'province', type: 'varchar', nullable: true })
  province?: string;

  @Column({ name: 'city', type: 'varchar', nullable: true })
  city?: string;

  @Column({ name: 'postal_code', type: 'varchar', nullable: true })
  postal_code?: string;

  @Column({ name: 'bank_name', type: 'varchar', nullable: true })
  bank_name?: string;

  @Column({ name: 'bank_account_number', type: 'varchar', nullable: true })
  bank_account_number?: string;

  @Column({ name: 'bank_account_name', type: 'varchar', nullable: true })
  bank_account_name?: string;

  @Column({ name: 'account_bank_name', type: 'varchar', nullable: true })
  account_bank_name?: string;

  @Column({ name: 'status', type: 'varchar', nullable: true })
  status?: string;

  @Column({ name: 'phone_number', type: 'varchar', nullable: true })
  phone_number?: string;

  @Column({ name: 'email', type: 'varchar', nullable: true })
  email?: string;

  @Column({ name: 'address', type: 'varchar', nullable: true })
  address?: string;

  @Column({ name: 'heir_name', type: 'varchar', nullable: true })
  heir_name?: string;

  @Column({ name: 'heir_relation_name', type: 'varchar', nullable: true })
  heir_relation_name?: string;

  @Column({ name: 'heir_date_of_birth', type: 'date', nullable: true })
  heir_date_of_birth?: Date;

  @Column({ name: 'confirmed', type: 'boolean', nullable: true })
  confirmed?: boolean;

  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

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

  @DeleteDateColumn()
  deleted_at: string;

  @Column({ name: 'file', type: 'varchar', nullable: true })
  file?: string;

  @Column({ name: 'sk_phk_file', type: 'varchar', nullable: true })
  sk_phk_file?: string;

  @Column({ name: 'organization_code', type: 'varchar', nullable: true })
  organization_code?: string;

  @Column({ name: 'organization_name', type: 'varchar', nullable: true })
  organization_name?: string;

  @Column({
    name: 'office_type_code',
    type: 'varchar',
    nullable: true,
  })
  office_type_code?: string;

  @Column({
    name: 'office_type_name',
    type: 'varchar',
    nullable: true,
  })
  office_type_name?: string;

  @Column({
    name: 'grade_code',
    type: 'varchar',
    nullable: true,
  })
  grade_code?: string;

  @Column({
    name: 'grade_name',
    type: 'varchar',
    nullable: true,
  })
  grade_name?: string;

  @Column({
    name: 'position_code',
    type: 'varchar',
    nullable: true,
  })
  position_code?: string;

  @Column({
    name: 'position_name',
    type: 'text',
    nullable: true,
  })
  position_name?: string;

  @Column({
    name: 'payroll_area_code',
    type: 'varchar',
    nullable: true,
  })
  payroll_area_code?: string;

  @Column({
    name: 'payroll_area_name',
    type: 'text',
    nullable: true,
  })
  payroll_area_name?: string;

  @ManyToMany(() => EthicsLhpp, (lhpp) => lhpp.employees)
  @JoinTable({
    name: 'employee_lhpp',
    joinColumn: { name: 'employee_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'lhpp_id', referencedColumnName: 'id' },
  })
  lhpps?: EthicsLhpp[];

  @OneToMany(() => ForumMembers, (forumMember) => forumMember.employee)
  forum_members: ForumMembers[];

  @OneToMany(() => ForumEmployeeStatus, (forumStatus) => forumStatus.employee)
  forum_statuses: ForumEmployeeStatus[];

  @OneToMany(
    () => ForumRecommendation,
    (recommendation) => recommendation.employee,
  )
  forum_recommendations: ForumRecommendation[];

  @OneToMany(
    () => DiscussionForumApproval,
    (forumApproval) => forumApproval.employee,
  )
  forum_approvals: DiscussionForumApproval[];

  @OneToMany(() => ForumMinutes, (forumMinutes) => forumMinutes.employee)
  forum_minutes: ForumMinutes[];

  @OneToOne(() => SubmissionPhk, (submissionPhk) => submissionPhk.employee, {
    eager: false,
  })
  @JoinColumn({ name: 'short_nik', referencedColumnName: 'short_nik' })
  submissionPhk: SubmissionPhk;

  @OneToMany(() => Sanction, (sanction) => sanction.employee)
  sanctions: Sanction[];

  @OneToMany(
    () => SanctionApproval,
    (SanctionApproval) => SanctionApproval.employee,
  )
  sanction_approvals: SanctionApproval[];

  @OneToMany(
    () => SanctionApprovalHistory,
    (sanctionApprovalHistory) => sanctionApprovalHistory.sanction,
  )
  sanction_approval_histories: SanctionApprovalHistory[];

  @OneToMany(
    () => DiscussionForumApprovalHistory,
    (approvalHistory) => approvalHistory.employee,
  )
  forum_approval_histories: DiscussionForumApprovalHistory[];
}
