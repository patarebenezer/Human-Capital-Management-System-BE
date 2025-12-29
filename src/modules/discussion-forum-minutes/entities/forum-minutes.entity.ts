import { DiscussionForum } from 'src/modules/discussion-forum/entities/discussion-forum.entity';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('forum_minutes')
export class ForumMinutes {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'comment',
    type: 'text',
    nullable: true,
  })
  comment?: string;

  @Column({
    name: 'minutes_file_path',
    type: 'text',
    nullable: true,
  })
  minutes_file_path?: string;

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

  @ManyToOne(() => Employee, (emp) => emp.forum_minutes)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @ManyToOne(() => EthicsLhpp, (lhpp) => lhpp.forum_minutes)
  @JoinColumn({ name: 'lhpp_id' })
  lhpp: EthicsLhpp;

  @ManyToOne(() => DiscussionForum, (forum) => forum.forum_minutes)
  @JoinColumn({ name: 'discussion_forum_id' })
  discussion_forum: DiscussionForum;
}
