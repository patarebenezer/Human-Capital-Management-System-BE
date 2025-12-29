import { DraftStatus, SubmissionPhkStatus } from 'src/shared/utils/enum';
import { ReturnAssetsDetailDto } from './return-assets-detail.dto';

export class ReturnAssetsDetailEmployeeDto {
  id?: string;
  short_nik: string;
  leader_nik: string;
  indirect_leader_nik: string;
  name: string;
  job_grade_code: string;
  corporate_band_code: string;
  start_date: Date | string;
  submission_phk_type_code: string;
  submission_phk_type_name: string;
  submission_phk_category_code: string;
  submission_phk_category_name: string;
  skPhkFile: string | null;
  applicant: string;
  submissionStatus: SubmissionPhkStatus;
  status: boolean;
  is_deleted: boolean;
  created_at: Date | string;
  updated_at: Date | string;
  letterNumber?: string | null;
  draft_status: DraftStatus;
  employee: {
    short_nik: string;
    long_nik: string;
    name: string;
    person_grade_name: string;
    job_grade_code: string;
    job_grade_name: string;
    working_periode: string;
    branch_code: string;
    branch_name: string;
    organization_code: string;
    organization_name: string;
    position_code: string;
    position_name: string | null;
  };
  nik: string;
  email: string;
  branchCode: string;
  organization: string;
  position: string;
  inventories: ReturnAssetsDetailDto[];
}

export class ReturnAssetsDetailEmployeeResponseDto {
  nik: string;
  email: string;
  branchCode: string;
  organization: string;
  position: string;
  inventories: ReturnAssetsDetailDto[];
}

export class SubmissionPhkReturnAssetsDto {
  short_nik: string;
  leader_nik: string;
  indirect_leader_nik: string;
  name: string;
  job_grade_code: string;
  corporate_band_code: string;
  start_date: string;
  submission_phk_type_code: string;
  submission_phk_type_name: string;
  submission_phk_category_code: string;
  submission_phk_category_name: string;
  skPhkFile: string | null;
  applicant: string;
  submissionStatus: string;
  status: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  letterNumber: string | null;
  draft_status: string;
  employee: {
    short_nik: string;
    long_nik: string;
    name: string;
    person_grade_name: string;
    job_grade_code: string;
    job_grade_name: string;
    working_periode: string;
    branch_code: string;
    branch_name: string;
    organization_code: string;
    organization_name: string;
    position_code: string;
    position_name: string | null;
  };
}
