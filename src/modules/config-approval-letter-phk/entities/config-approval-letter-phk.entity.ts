import { PhkTypeCodeEnum, PhkTypeNameEnum } from 'src/shared/utils/enum';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('config_approval_letter_phk')
export class ConfigApprovalLetterPhk {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'position_code', type: 'varchar', length: 50 })
  positionCode: string;

  @Column({ name: 'position_name', type: 'varchar', length: 50 })
  positionName: string;

  @Column({ name: 'corporate_band_code', type: 'varchar', length: 50 })
  corporateBandCode: string;

  @Column('enum', { name: 'submission_phk_type_code', enum: PhkTypeCodeEnum })
  submissionPhkTypeCode: PhkTypeCodeEnum;

  @Column('enum', { name: 'submission_phk_type_name', enum: PhkTypeNameEnum })
  submissionPhkTypeName: PhkTypeNameEnum;

  @Column({ name: 'sequence_approval_number' })
  sequenceApprovalNumber: number;
}
