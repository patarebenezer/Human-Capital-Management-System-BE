import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('employee_child')
export class EmployeeChild {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'short_nik', type: 'varchar' })
  shortNik: string;

  @Column({ name: 'name', type: 'varchar' })
  name: string;

  @Column({ name: 'birth_place', type: 'varchar', nullable: true })
  birthPlace?: string;

  @Column({ name: 'birth_date', type: 'date', nullable: true })
  birthDate?: Date;

  @Column({ name: 'gender', type: 'varchar', nullable: true })
  gender?: string;

  @Column({ name: 'sequence_child', nullable: true })
  sequenceChild?: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
