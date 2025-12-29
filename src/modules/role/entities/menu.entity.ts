import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('menu')
export class Menu {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'sort', type: 'int' })
  sort: number;

  @Column({ name: 'category', type: 'varchar', length: 100 })
  category: string;

  @Column({ name: 'level_access', type: 'varchar', length: 255 })
  level_access: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'status_active', type: 'boolean', default: true })
  status_active: boolean;

  @CreateDateColumn({ name: 'created_by', type: 'varchar', length: 50 })
  created_by?: string;

  @CreateDateColumn({ name: 'created_date', type: 'timestamp with time zone' })
  created_date?: Date;

  @UpdateDateColumn({ name: 'updated_by', type: 'varchar', length: 50 })
  updated_by?: string;

  @UpdateDateColumn({ name: 'updated_date', type: 'timestamp with time zone' })
  updated_date?: Date;

  @CreateDateColumn({ name: 'created_client_id', type: 'varchar', length: 50 })
  created_client_id?: string;

  @UpdateDateColumn({ name: 'updated_client_id', type: 'varchar', length: 50 })
  updated_client_id?: string;
}
