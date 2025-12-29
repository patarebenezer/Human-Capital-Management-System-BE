import { HcEmployeeDetailDto } from 'src/modules/hc-employee/dto/detail-hc-employee';
import { HcEmployeeLeaderDefinitifDto } from 'src/modules/hc-employee/dto/hc-leader-definitif';
import { HcEmployeePositionDefinitifDto } from 'src/modules/hc-employee/dto/hc-position-definitif';

export class EmployeeSubmissionPhkDetailPresenter {
  short_nik: string;
  long_nik: string;
  name: string;
  email: string;
  date_of_birth: Date | null;
  place_of_birth: string;
  person_grade_name: string;
  job_grade_code: string;
  job_grade_name: string;
  working_periode: string;
  branch_code: string;
  branch_name: string;
  start_work_date: Date | null;
  last_position: string;
  phone_number: string;
  status: string;
  address: string;
  organization_code: string;
  organization_name: string;
  leader_code: string;
  indirect_leader_code: string;
  corporate_band_code: string;
  retirement_date: string;
  leader?: HcEmployeeLeaderDefinitifDto;

  static mapToEmployeeSubmissionPhkDetailPresenter(
    employee: HcEmployeeDetailDto,
    positionDefinitif: HcEmployeePositionDefinitifDto,
    indirectLeader: HcEmployeeLeaderDefinitifDto,
  ): EmployeeSubmissionPhkDetailPresenter {
    return {
      short_nik: employee.short_nik,
      long_nik: employee.long_nik,
      name: employee.name,
      email: employee.email,
      date_of_birth: employee.dob ? new Date(employee.dob) : null,
      place_of_birth: employee.pob,
      person_grade_name: employee.grade_name,
      job_grade_code: positionDefinitif.job_grade_code,
      job_grade_name: positionDefinitif.job_grade_name,
      working_periode: this.getPeriodeFromStartDate(employee.join_date),
      branch_code: employee.branch_code,
      branch_name: employee.branch_name,
      start_work_date: employee.join_date ? new Date(employee.join_date) : null,
      last_position: positionDefinitif.position_code,
      phone_number: employee.primary_phone,
      status: employee.status,
      address: employee.address,
      organization_code: positionDefinitif.organization_code,
      organization_name: positionDefinitif.organization_name,
      leader_code: employee.leader_code,
      indirect_leader_code: indirectLeader.short_nik,
      corporate_band_code: positionDefinitif.corporate_band_code,
      retirement_date: employee.retirement_date,
      leader: indirectLeader,
    };
  }

  static getPeriodeFromStartDate(startDateStr: string): string {
    const startDate = new Date(startDateStr);
    const now = new Date();

    let years = now.getFullYear() - startDate.getFullYear();
    let months = now.getMonth() - startDate.getMonth();

    if (months < 0) {
      years -= 1;
      months += 12;
    }

    return `${years} tahun ${months} bulan`;
  }
}
