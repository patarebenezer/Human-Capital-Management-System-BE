import {
  PengajuEnum,
  PhkCategoryCodeEnum,
  PhkCategoryNameEnum,
  PhkTypeCodeEnum,
  PhkTypeNameEnum,
  SubmissionPhkStatus,
} from 'src/shared/utils/enum';
import { SubmissionPhkDetailDto } from '../dto/submission-phk.dto';

export class SubmissionPhkDetailPresenter {
  id?: string;
  short_nik: string;
  leader_nik: string;
  indirect_leader_nik: string;
  name: string;
  job_grade_code: string;
  corporate_band_code: string;
  start_date: string;
  submission_phk_type_code: PhkTypeCodeEnum;
  submission_phk_type_name: PhkTypeNameEnum;
  submission_phk_category_code: PhkCategoryCodeEnum;
  submission_phk_category_name: PhkCategoryNameEnum;
  sk_phk_file?: string;
  applicant: PengajuEnum;
  submission_status: SubmissionPhkStatus;
  draft_status: string;
  letter_number?: string;
  status?: string;
  is_deleted?: boolean;
  created_at?: string;
  updated_at?: string;

  static mapToSubmissionPhkDetailPresenter(
    dto: SubmissionPhkDetailDto,
  ): SubmissionPhkDetailPresenter {
    return {
      short_nik: dto.short_nik,
      leader_nik: dto.leader_nik,
      indirect_leader_nik: dto.indirect_leader_nik,
      name: dto.name,
      job_grade_code: dto.job_grade_code,
      corporate_band_code: dto.corporate_band_code,
      start_date:
        dto.start_date instanceof Date
          ? dto.start_date.toISOString()
          : dto.start_date,
      submission_phk_type_code: dto.submission_phk_type_code as PhkTypeCodeEnum,
      submission_phk_type_name: dto.submission_phk_type_name as PhkTypeNameEnum,
      submission_phk_category_code:
        dto.submission_phk_category_code as PhkCategoryCodeEnum,
      submission_phk_category_name:
        dto.submission_phk_category_name as PhkCategoryNameEnum,
      sk_phk_file: dto.skPhkFile,
      applicant: dto.applicant,
      submission_status: dto.submissionStatus,
      draft_status: dto.draft_status,
      letter_number: dto.letter_number,
      status:
        typeof dto.status === 'boolean' ? dto.status.toString() : dto.status,
      is_deleted: dto.is_deleted,
      created_at:
        dto.created_at instanceof Date
          ? dto.created_at.toISOString()
          : dto.created_at,
      updated_at:
        dto.updated_at instanceof Date
          ? dto.updated_at.toISOString()
          : dto.updated_at,
    };
  }
}
