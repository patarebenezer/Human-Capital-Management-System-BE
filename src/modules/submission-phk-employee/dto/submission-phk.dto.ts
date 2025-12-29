import { PengajuEnum, SubmissionPhkStatus } from 'src/shared/utils/enum';

export class SubmissionPhkResignationDto {
  submission_phk_id: string;
  short_nik: string;
  offboarding_task_file?: string;
}

export class SubmissionPhkSickDto {
  submission_phk_id: string;
  short_nik: string;
  statement_sick_file?: string;
  offboarding_task_file?: string;
}

export class SubmissionPhkDetailDto {
  id?: string;
  short_nik: string;
  leader_nik: string;
  indirect_leader_nik: string;
  name: string;
  job_grade_code: string;
  corporate_band_code: string;
  start_date: Date | null;
  submission_phk_type_code: string;
  submission_phk_type_name: string;
  submission_phk_category_code: string;
  submission_phk_category_name: string;
  skPhkFile?: string;
  applicant: PengajuEnum;
  submissionStatus: SubmissionPhkStatus;
  draft_status: string;
  letter_number?: string;
  status?: boolean;
  is_deleted?: boolean;
  created_at?: Date | null;
  updated_at?: Date | null;
  letterNumber?: string;
}
