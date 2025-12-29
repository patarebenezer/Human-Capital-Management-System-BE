import { Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export class GlobalEntity {
  @Column({ type: 'varchar', length: 50 })
  created_by: string;

  @CreateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'NOW()',
  })
  created_date: Date;

  @Column({ type: 'varchar', length: 50 })
  updated_by: string;

  @UpdateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'NOW()',
  })
  updated_date: Date;

  @Column({ type: 'varchar', length: 8 })
  created_client_id: string;

  @Column({ type: 'varchar', length: 8 })
  updated_client_id: string;
}
