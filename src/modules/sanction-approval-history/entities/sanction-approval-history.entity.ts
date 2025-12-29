import { Employee } from 'src/modules/employee/entities/employee.entity';
import { Sanction } from 'src/modules/sanction/entities/sanction.entity';
import { ApproverPosition, StatusApproval } from 'src/shared/utils/enum';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('sanction_approval_history')
export class SanctionApprovalHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ApproverPosition,
  })
  position: ApproverPosition;

  @Column({
    type: 'int',
  })
  sequence: number;

  @Column({
    type: 'enum',
    enum: StatusApproval,
  })
  status: StatusApproval;

  @Column({
    type: 'text',
    nullable: true,
  })
  comment: string;

  @Column({
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
  })
  action_date: Date;

  @ManyToOne(() => Sanction, (sanction) => sanction.approval_histories)
  @JoinColumn({ name: 'sanction_id' })
  sanction: Sanction;

  @ManyToOne(() => Employee, (emp) => emp.sanction_approval_histories)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;
}
