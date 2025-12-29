import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { JobRoleService } from '../role/services/job-role/job-role.service';

@Injectable()
export class AuthService {
  private readonly context: string = 'user-role';
  constructor(
    private readonly jobRoleService: JobRoleService,
    private readonly cacheService: CacheService,
    @Inject(forwardRef(() => HcEmployeeService))
    private readonly hcEmployeeService: HcEmployeeService,
  ) {}

  private readonly logger = new Logger();

  async authSSO(agata: AgataHeaders) {
    if (!agata.userId) {
      throw new BadRequestException();
    }

    const employeeData = await this.hcEmployeeService.getEmployeeByNik(
      agata.userId,
      agata,
    );
    const hcEmployeeDetail =
      await this.hcEmployeeService.getEmployeeByCurrentOrganization(
        agata.userId,
        agata,
      );

    if (!employeeData) {
      this.logger.warn(`return employee = false`);
      throw new NotFoundException('Employee not found');
    }

    const roleData = await this.jobRoleService.findJobRoleBySsoCodeAndOrgCode(
      employeeData?.job_code,
      employeeData?.organization_unit_code,
    );

    if (roleData.length === 0 || !roleData) {
      throw new UnauthorizedException('Unauthorized access, role not found');
    }

    const params = {
      nik: agata.userId,
    };
    const cacheData = {
      role: roleData?.[0]?.role_id,
      ...(hcEmployeeDetail && {
        payroll_area_code: hcEmployeeDetail.payroll_area_code,
        payroll_area_name: hcEmployeeDetail.payroll_area_name,
      }),
    };

    await this.cacheService.set(
      this.context + `-${agata.userId}`,
      { params },
      cacheData,
    );

    const result = {
      nik: employeeData.short_nik,
      nama: employeeData.name,
      kodeJabatan: employeeData.job_code,
      namaJabatan: employeeData.job_name,
      organizationCode: employeeData.organization_unit_code,
      organizationName: employeeData.organization_unit_name,
      unitkerjaCode: employeeData.branch_code,
      unitkerjaName: employeeData.branch_name,
      leaderCode: employeeData.leader_code,
      jenisKantor: employeeData.office_type_id,
      userRole: roleData?.[0]?.role_id,
    };

    return result;
  }
}
