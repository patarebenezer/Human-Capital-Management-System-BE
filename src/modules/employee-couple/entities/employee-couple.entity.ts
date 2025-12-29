import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('employee_couples')
export class EmployeeCouple {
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

  @Column({ name: 'marriage_date', type: 'date', nullable: true })
  marriageDate?: Date;

  @Column({ name: 'couple_status', type: 'varchar', nullable: true })
  coupleStatus?: string;

  @Column({ name: 'sequence_couple', nullable: true })
  sequenceCouple?: number;

  @Column({ name: 'postal_code', nullable: true })
  postalCode: string;

  @Column({ name: 'province', nullable: true })
  province: string;

  @Column({ name: 'regency', nullable: true })
  regency: string;

  @Column({ name: 'district', nullable: true })
  district: string;

  @Column({ name: 'village', nullable: true })
  village: string;

  @Column({ name: 'rt', nullable: true })
  rt: string;

  @Column({ name: 'rw', nullable: true })
  rw: string;

  @Column({ name: 'domicile', nullable: true })
  domicile?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
