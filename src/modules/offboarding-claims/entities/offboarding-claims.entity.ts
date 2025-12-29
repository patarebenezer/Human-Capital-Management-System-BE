import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('offboarding_claims')
export class OffboardingClaims {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'short_nik', type: 'varchar', length: 9, nullable: false })
  short_nik: string;

  @Column({
    name: 'payment_number',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  payment_number?: string;

  @Column({
    name: 'payment_name',
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  payment_name: string;

  @Column({
    name: 'payment_total',
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  payment_total: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  status?: string;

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
}
