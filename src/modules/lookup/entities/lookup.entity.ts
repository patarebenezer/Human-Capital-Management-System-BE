import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { GlobalEntity } from '../../global.entity';

@Entity('lookup')
export class Lookup extends GlobalEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 150 })
  label: string;

  @Column({ type: 'varchar', length: 150, default: '' })
  value: string;

  @Column({ type: 'int', default: 0 })
  sort: number;
}
