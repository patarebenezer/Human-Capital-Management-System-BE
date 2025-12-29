import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsString, Length } from 'class-validator';
import {
  PengajuEnum,
  PhkCategoryCodeEnum,
  PhkCategoryNameEnum,
  PhkTypeCodeEnum,
  PhkTypeNameEnum,
  SubmissionPhkStatus,
} from 'src/shared/utils/enum';

export class CreateSubmissionPhkDto {
  @ApiProperty({ maxLength: 9 })
  @IsString()
  @Length(1, 9)
  short_nik: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  job_grade_code?: string;

  @ApiProperty()
  @IsString()
  corporate_band_code?: string;

  @ApiProperty({ type: String, format: 'date' })
  @IsDate()
  @Type(() => Date)
  start_date: Date;

  submission_phk_type_code?: PhkTypeCodeEnum;
  submission_phk_type_name?: PhkTypeNameEnum;
  submission_phk_category_code?: PhkCategoryCodeEnum;
  submission_phk_category_name?: PhkCategoryNameEnum;
  skPhkFile?: string;
  status?: boolean;
  submissionStatus?: SubmissionPhkStatus;
  region?: string;

  @ApiProperty({ default: false })
  @IsBoolean()
  is_deleted: boolean;

  leader_nik?: string;
  indirect_leader_nik?: string;
  applicant?: PengajuEnum;
}
