import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('employee_absen')
export class EmployeeAbsen {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'short_nik' })
  shortNik: string;

  @Column({ nullable: true, name: 'long_nik' })
  longNik: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true, name: 'primary_phone' })
  primaryPhone: string;

  @Column({ nullable: true, name: 'leader_code' })
  leaderCode: string;

  @Column({ nullable: true, name: 'leader_name' })
  leaderName: string;

  @Column({ nullable: true, name: 'job_code' })
  jobCode: string;

  @Column({ nullable: true, name: 'job_name' })
  jobName: string;

  @Column({ nullable: true, name: 'position_code' })
  positionCode: string;

  @Column({ nullable: true, name: 'position_name' })
  positionName: string;

  @Column({ nullable: true, name: 'person_grade_code' })
  personGradeCode: string;

  @Column({ nullable: true, name: 'person_grade_name' })
  personGradeName: string;

  @Column({ nullable: true, name: 'job_grade_code' })
  jobGradeCode: string;

  @Column({ nullable: true, name: 'job_grade_name' })
  jobGradeName: string;

  @Column({ nullable: true, name: 'corporate_band_code' })
  corporateBandCode: string;

  @Column({ nullable: true, name: 'corporate_band_name' })
  corporateBandName: string;

  @Column({ nullable: true, name: 'organization_code' })
  organizationCode: string;

  @Column({ nullable: true, name: 'organization_name' })
  organizationName: string;

  @Column({ nullable: true, name: 'branch_code' })
  branchCode: string;

  @Column({ nullable: true, name: 'branch_name' })
  branchName: string;

  @Column({ nullable: true, name: 'office_type_code' })
  officeTypeCode: string;

  @Column({ nullable: true, name: 'office_type_name' })
  officeTypeName: string;

  @Column({ nullable: true, name: 'total_absen' })
  totalAbsen: number;

  @Column({ nullable: true })
  status: string;

  @Column({ default: false, name: 'is_sync' })
  isSync: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
