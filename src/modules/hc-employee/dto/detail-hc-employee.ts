import { CreateEmployeeDto } from 'src/modules/employee/dto/create-employee.dto';
import { Tembusan } from '../presenter/hc-employee-detail.presenter';

export class HcEmployeeDetailDto {
  short_nik: string;
  long_nik?: string;
  name?: string;
  dob?: string;
  pob?: string;
  email?: string;
  photo_path?: string;
  organization_unit_code?: string;
  organization_unit_name?: string;
  grade_code?: string;
  grade_name?: string;
  job_code?: string;
  job_name?: string;
  position_code?: string;
  position_name?: string;
  primary_phone?: string;
  branch_code?: string;
  branch_name?: string;
  office_type_id?: string;
  office_type?: string;
  leader_code?: string;
  leader_name?: string;
  status?: string;
  join_date?: string;
  retirement_date?: string;
  gender?: string;
  religion?: string;
  relation?: string;
  last_education?: string;
  address?: string;
  last_level_education?: string;
  ethicsLhpp?: boolean;
  tembusan?: Tembusan[];
  region_type?: string;
  payroll_area_code?: string;
  payroll_area_name?: string;

  static mapToCreateEmployeeDto(
    hcEmployeeDto: HcEmployeeDetailDto,
  ): CreateEmployeeDto {
    return {
      short_nik: hcEmployeeDto.short_nik,
      long_nik: hcEmployeeDto.long_nik,
      name: hcEmployeeDto.name,
      date_of_birth: new Date(hcEmployeeDto.dob),
      place_of_birth: hcEmployeeDto.pob,
      email: hcEmployeeDto.email,
      organization_code: hcEmployeeDto.organization_unit_code,
      organization_name: hcEmployeeDto.organization_unit_name,
      person_grade_name: hcEmployeeDto.grade_name,
      job_grade_code: hcEmployeeDto.job_code,
      job_grade_name: hcEmployeeDto.job_name,
      last_position: hcEmployeeDto.position_code,
      phone_number: hcEmployeeDto.primary_phone,
      status: hcEmployeeDto.status,
      address: hcEmployeeDto.address,
      branch_code: hcEmployeeDto.branch_code,
      branch_name: hcEmployeeDto.branch_name,
      office_type_code: hcEmployeeDto.office_type_id,
      office_type_name: hcEmployeeDto.office_type,
      grade_code: hcEmployeeDto.grade_code,
      grade_name: hcEmployeeDto.grade_name,
      position_code: hcEmployeeDto.position_code,
      position_name: hcEmployeeDto.position_name,
      payroll_area_code: hcEmployeeDto.payroll_area_code,
      payroll_area_name: hcEmployeeDto.payroll_area_name,
    };
  }
}
