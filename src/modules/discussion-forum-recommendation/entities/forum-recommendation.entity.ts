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
import { DiscussionForum } from '../../discussion-forum/entities/discussion-forum.entity';
import { CompanyLossDto } from '../dto/company-loss.dto';

@Entity('forum_recommendations')
export class ForumRecommendation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'aggravating_factors',
    type: 'text',
    array: true,
    nullable: true,
  })
  aggravating_factors?: string[];

  @Column({
    name: 'mitigating_factors',
    type: 'text',
    array: true,
    nullable: true,
  })
  mitigating_factors?: string[];

  @Column({
    name: 'method_of_operations',
    type: 'text',
    array: true,
    nullable: true,
  })
  method_of_operations?: string[];

  @Column({
    name: 'labor_opinion',
    type: 'text',
    nullable: true,
  })
  labor_opinion?: string;

  @Column({
    name: 'settlement_money',
    type: 'numeric',
    precision: 16,
    scale: 2,
    nullable: true,
    default: 0.0,
  })
  settlement_money?: number;

  @Column({
    name: 'actual_material_loss',
    type: 'numeric',
    precision: 16,
    scale: 2,
    nullable: true,
    default: 0.0,
  })
  actual_material_loss?: number;

  @Column({
    name: 'non_material_loss',
    type: 'text',
    nullable: true,
  })
  non_material_loss?: string;

  @Column({
    name: 'sanction',
    type: 'varchar',
    nullable: true,
  })
  sanction?: string;

  @Column({
    name: 'consequence',
    type: 'text',
    nullable: true,
  })
  consequence?: string;

  @Column({
    name: 'chronology_notes',
    type: 'text',
    nullable: true,
  })
  chronology_notes?: string;

  @Column({
    name: 'company_losses',
    type: 'json',
    nullable: true,
    default: () => "'[]'",
  })
  company_losses?: CompanyLossDto[];

  @Column({
    name: 'attachment_clarification',
    type: 'text',
    nullable: true,
  })
  attachment_clarification?: string;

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

  @Column('uuid')
  employee_id: string;

  @ManyToOne(() => Employee, (emp) => emp.forum_recommendations)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column('uuid')
  lhpp_id: string;

  @ManyToOne(() => EthicsLhpp, (lhpp) => lhpp.forum_recommendations)
  @JoinColumn({ name: 'lhpp_id' })
  lhpp: EthicsLhpp;

  @Column('uuid')
  discussion_forum_id: string;

  @ManyToOne(() => DiscussionForum, (forum) => forum.recommendations)
  @JoinColumn({ name: 'discussion_forum_id' })
  discussion_forum: DiscussionForum;
}
