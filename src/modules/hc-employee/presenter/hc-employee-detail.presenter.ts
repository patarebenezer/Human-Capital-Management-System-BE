import * as moment from 'moment';
import { HcEmployeeDetailDto } from '../dto/detail-hc-employee';

export interface Tembusan {
  name: string;
  location: string;
}

export class HcEmployeeDetailPresenter {
  short_nik: string;
  long_nik: string;
  name: string;
  dob: string;
  pob: string;
  email: string;
  photo_path: string;
  organization_unit_code: string;
  organization_unit_name: string;
  person_grade_code: string;
  person_grade_name: string;
  job_code: string;
  job_grade: string;
  position_code: string;
  position_name: string;
  primary_phone: string;
  last_branch_code: string;
  last_branch_name: string;
  office_type_id: string;
  office_type: string;
  leader_code: string;
  leader_name: string;
  status: string;
  join_date: string;
  retirement_date: string;
  gender: string;
  religion: string;
  relation: string;
  last_education: string;
  address: string;
  last_level_education: string;
  working_period: string;
  ethicsLhpp: boolean;

  static mapToHcEmployeeDetailPresenter(
    hcEmployeeDetailDto: HcEmployeeDetailDto,
  ): HcEmployeeDetailPresenter {
    if (hcEmployeeDetailDto) {
      const now = moment(Date.now());
      const join = moment(hcEmployeeDetailDto.join_date);
      const working_period = moment.duration(now.diff(join)).humanize();
      return {
        short_nik: hcEmployeeDetailDto.short_nik,
        long_nik: hcEmployeeDetailDto.long_nik,
        name: hcEmployeeDetailDto.name,
        dob: hcEmployeeDetailDto.dob,
        pob: hcEmployeeDetailDto.pob,
        email: hcEmployeeDetailDto.email,
        photo_path: hcEmployeeDetailDto.photo_path,
        organization_unit_code: hcEmployeeDetailDto.organization_unit_code,
        organization_unit_name: hcEmployeeDetailDto.organization_unit_name,
        person_grade_code: hcEmployeeDetailDto.grade_code,
        person_grade_name: hcEmployeeDetailDto.grade_name,
        job_code: hcEmployeeDetailDto.job_code,
        job_grade: hcEmployeeDetailDto.job_name,
        position_code: hcEmployeeDetailDto.position_code,
        position_name: hcEmployeeDetailDto.position_name,
        primary_phone: hcEmployeeDetailDto.primary_phone,
        last_branch_code: hcEmployeeDetailDto.branch_code,
        last_branch_name: hcEmployeeDetailDto.branch_name,
        office_type_id: hcEmployeeDetailDto.office_type_id,
        office_type: hcEmployeeDetailDto.office_type,
        leader_code: hcEmployeeDetailDto.leader_code,
        leader_name: hcEmployeeDetailDto.leader_name,
        status: hcEmployeeDetailDto.status,
        join_date: hcEmployeeDetailDto.join_date,
        retirement_date: hcEmployeeDetailDto.retirement_date,
        gender: hcEmployeeDetailDto.gender,
        religion: hcEmployeeDetailDto.religion,
        relation: hcEmployeeDetailDto.relation,
        last_education: hcEmployeeDetailDto.last_education,
        address: hcEmployeeDetailDto.address,
        last_level_education: hcEmployeeDetailDto.last_level_education,
        working_period: working_period,
        ethicsLhpp: hcEmployeeDetailDto.ethicsLhpp,
      };
    }
  }
}
