import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'draft_settings' })
export class DraftSetting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'template_name' })
  templateName: string;

  @Column({ name: 'template_type' })
  templateType: string;

  @Column({ name: 'pasal_penetapan' })
  pasalPenetapan: string;

  @Column({ name: 'content' })
  content: string;

  @Column({ name: 'created_at' })
  createdAt: Date;
}
