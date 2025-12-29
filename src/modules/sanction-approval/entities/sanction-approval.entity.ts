import { Employee } from 'src/modules/employee/entities/employee.entity';
import { Sanction } from 'src/modules/sanction/entities/sanction.entity';
import { ApproverPosition, StatusApproval } from 'src/shared/utils/enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('sanction_approval')
export class SanctionApproval {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'position',
    type: 'enum',
    enum: ApproverPosition,
    default: ApproverPosition.SECRETARY,
  })
  position: ApproverPosition;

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

  @ManyToOne(() => Sanction, (sanction) => sanction.approvals)
  @JoinColumn({ name: 'sanction_id' })
  sanction: Sanction;

  @ManyToOne(() => Employee, (emp) => emp.sanction_approvals)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;
}
