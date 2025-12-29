import { Injectable } from '@nestjs/common';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { EmployeeIdentity } from 'src/shared/types/general';
import { countRangeDate } from 'src/shared/utils/general';
import { CreateEmployeeChildDto } from '../employee-child/dto/create-employee-child.dto';
import { EmployeeChildService } from '../employee-child/employee-child.service';
import { EmployeeCoupleService } from '../employee-couple/employee-couple.service';
import { EmployeeCouple } from '../employee-couple/entities/employee-couple.entity';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { SubmissionPhkService } from '../submission-phk/submission-phk.service';

@Injectable()
export class OffboardingTaskIdentityConfirmationService {
  constructor(
    private readonly submissionPhkService: SubmissionPhkService,
    private readonly employeeService: HcEmployeeService,
    private readonly employeeInternalService: EmployeeService,
    private readonly employeeCoupleInternalService: EmployeeCoupleService,
    private readonly employeeChildrenInternalService: EmployeeChildService,
  ) {}

  async find(nik: string, agata: AgataHeaders) {
    const employee = await this.employeeInternalService.findIntern(nik);
    const isEmployeeExist = employee ? employee.confirmed : false;

    console.log('find employee', employee, isEmployeeExist);
    if (isEmployeeExist) {
      return this.getDataEmployee(nik, employee as unknown as Employee);
    }
    return this.getDataCommonEmployee(nik, agata);
  }

  async getDataCommonEmployee(nik: string, agata: AgataHeaders) {
    let couple = null;
    let children = null;
    console.log(nik, agata, 'cek nik dan agata');

    const employee = await this.employeeService.getEmployeeByNik(nik, agata);
    if (employee.status === '1') {
      const coupleData = await this.employeeService.getEmployeeCouple(
        nik,
        agata,
      );
      children = await this.employeeService.getEmployeeChild(nik, agata);
      couple = coupleData.length ? coupleData[0] : null;
    }

    let childrenResult = null;
    if (employee.status === '1' && children) {
      childrenResult = children.length > 0 ? children : null;
    }

    const submissionPhk = await this.submissionPhkService.findAll(nik);
    console.log('submissionPhk', nik, submissionPhk);

    if (submissionPhk.data.length === 0) {
      throw new Error(`Submission PHK from nik ${nik} not found`);
    }

    return {
      status: false,
      submission_phk_id: submissionPhk.data[0].id,
      phk_type: submissionPhk.data[0].submission_phk_type_code,
      profile: employee,
      couple: employee.status === '1' ? couple : null,
      children: childrenResult,
    };
  }
  async getDataEmployee(nik: string, employee: Employee) {
    const result = {
      short_nik: employee.short_nik,
      status: true,
      submission_phk_id: null,
      phk_type: null,
      profile: null,
      couple: null,
      children: null,
    };

    const submissionPhk = await this.submissionPhkService.findAll(nik);
    if (submissionPhk.data.length > 0) {
      result.submission_phk_id = submissionPhk.data[0].id;
      result.phk_type = submissionPhk.data[0].submission_phk_type_code;
    }

    const setProfile = this.reverseMap(
      employee,
      'employee',
      employee.short_nik,
    );
    const couple = await this.employeeCoupleInternalService.findByNik(nik);
    const children = await this.employeeChildrenInternalService.findByNik(nik);
    const setCouple = this.reverseMap(couple, 'couple', nik);
    const setChilds = this.reverseMap(children, 'children', nik);

    result.profile = setProfile;
    result.couple = setCouple;
    result.children = setChilds;

    return result;
  }

  async setConfirmation(data: EmployeeIdentity) {
    console.log('setConfirmation', data);

    const profile = this.setMapEmployee('employee', data.profile);
    const setEmployee = await this.employeeInternalService.create(
      profile as unknown as Employee,
    );

    if (profile.status !== '2') {
      this.saveEmployeeCouple(data);
      this.saveEmployeeChildren(data);
    }

    console.log('setEmployee', setEmployee);

    return data;
  }

  async saveEmployeeCouple(data: EmployeeIdentity) {
    if (Array.isArray(data.couple)) {
      for (const [index, item] of data.couple.entries()) {
        const couple = this.setMapEmployee(
          'couple',
          item,
          data.profile.short_nik,
          index,
        );

        await this.employeeCoupleInternalService.create(
          couple as unknown as EmployeeCouple,
        );
      }
    }
    const couple = this.setMapEmployee(
      'couple',
      data.couple,
      data.profile.short_nik,
    );

    const setCouple = await this.employeeCoupleInternalService.create(
      couple as unknown as EmployeeCouple,
    );

    console.log('setCouple', setCouple);
  }

  async saveEmployeeChildren(data: EmployeeIdentity) {
    if (!data.children || data.children.length === 0) return;

    const childs = this.setMapEmployee(
      'children',
      data.children,
      data.profile.short_nik,
    );
    this.employeeChildrenInternalService.createBulk(
      childs as unknown as CreateEmployeeChildDto[],
    );
  }
  setMapEmployee(type, data, nik?: string, sequence?: number) {
    if (!data) return null;
    if (type === 'employee') {
      return {
        short_nik: data.short_nik,
        long_nik: data.long_nik,
        name: data.name,
        date_of_birth: data.dob,
        place_of_birth: data.pob,
        email: data.email,
        photo_path: data.photo_path,
        organization_code: data.organization_unit_code,
        organization_name: data.organization_unit_name,
        grade_code: data.grade_code,
        person_grade_name: data.grade_name,
        job_grade_code: data.job_code,
        job_grade_name: data.job_name,
        working_periode: countRangeDate(data.join_date, data.retirement_date),
        branch_code: data.branch_code,
        branch_name: data.branch_name,
        start_work_date: data.join_date,
        last_position: data.position_name,
        status: data.status,
        phone_number: data.primary_phone,
        address: data.address,
        position_code: data.position_code,
        primary_phone: data.primary_phone,
        office_type_id: data.office_type_id,
        office_type: data.office_type,
        leader_code: data.leader_code,
        leader_name: data.leader_name,
        retirement_date: data.retirement_date,
        confirmed: true,
      };
    }

    if (type === 'couple') {
      return {
        shortNik: nik,
        name: data.name,
        birthPlace: data.birth_place,
        birthDate: data.birth_date,
        relationship: data.relationship,
        sequenceCouple: sequence || 0,
      };
    }

    if (type === 'children') {
      return data.map((item, index) => ({
        shortNik: nik,
        name: item.name,
        birthPlace: item.birth_place,
        birthDate: item.birth_date,
        sequenceChild: index,
      }));
    }
  }

  reverseMap(data: any, type: string, nik?: string) {
    if (!data) return null;
    if (type === 'employee') {
      return {
        short_nik: data.short_nik,
        long_nik: data.long_nik,
        name: data.name,
        dob: data.date_of_birth,
        pob: data.place_of_birth,
        email: data.email,
        photo_path: data.file,
        organization_unit_code: data.organization_code,
        organization_unit_name: data.organization_name,
        person_grade_name: data.person_grade_name,
        grade_code: data.job_grade_code,
        grade_name: data.job_grade_name,
        job_code: data.job_grade_code,
        job_name: data.job_grade_name,
        join_date: data.start_work_date,
        position_name: data.last_position,
        status: data.status,
        primary_phone: data.phone_number,
        address: data.address,
        position_code: data.position_code,
        retirement_date: data.retirement_date,
        work_periode: data.working_periode,
      };
    }

    if (type === 'couple') {
      if (typeof data !== 'object') {
        data.map((item: any) => {
          return {
            nik: nik,
            name: item.name,
            birth_place: item.birthPlace,
            birth_date: item.birthDate,
            relationship: item.relationship,
            sequence: item.sequenceCouple || 0,
          };
        });
      }
      return {
        nik: nik,
        name: data.name,
        birth_place: data.birthPlace,
        birth_date: data.birthDate,
        relationship: data.coupleStatus,
        sequence: data.sequenceCouple || 0,
      };
    }

    if (type === 'children') {
      console.log('reverseMap children', typeof data, data);
      return data.map((item: any, index: number) => ({
        name: item.name,
        birth_date: item.birthDate,
        sequence: index,
      }));
    }
  }
}
