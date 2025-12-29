import { Employee } from 'src/modules/employee/entities/employee.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import { DiscussionForumEmployeeStatus } from 'src/shared/utils/enum';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DiscussionForum } from './discussion-forum.entity';

@Entity('forum_employee_status')
export class ForumEmployeeStatus {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: DiscussionForumEmployeeStatus,
    default: DiscussionForumEmployeeStatus.SANCTION_NOT_IMPOSED,
  })
  status?: DiscussionForumEmployeeStatus;

  @Column({ type: 'uuid', nullable: true })
  employee_id: string;

  @ManyToOne(() => Employee, (emp) => emp.forum_statuses)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ type: 'uuid', nullable: true })
  lhpp_id: string;

  @ManyToOne(() => EthicsLhpp, (lhpp) => lhpp.forum_employee_statuses)
  @JoinColumn({ name: 'lhpp_id' })
  lhpp: EthicsLhpp;

  @Column({ type: 'uuid', nullable: true })
  discussion_forum_id: string;

  @ManyToOne(() => DiscussionForum, (forum) => forum.employee_statuses)
  @JoinColumn({ name: 'discussion_forum_id' })
  discussion_forum: DiscussionForum;
}
