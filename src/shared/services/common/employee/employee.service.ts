import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { lastValueFrom } from 'rxjs';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { minGradeNikQ, typeOauthMCGW } from 'src/shared/utils/constant';
import { AssetService } from '../asset/asset.service';
import { exceptionHandler } from '../exception';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly httpService: HttpService,
    private readonly assetService: AssetService,
  ) {}

  private readonly MCGW_BASE_URL_SERVICE = process.env.MCGW_BASE_URL_SERVICE;
  private readonly MCGW_CLIENT_ID = process.env.MCGW_CLIENT_ID;
  private readonly AGATA_BASE_URL = process.env.AGATA_BASE_URL;

  private readonly logger = new Logger();

  async getEmployeeDetailService(nik: string) {
    const token = await this.assetService.getOAuthToken(typeOauthMCGW);

    const { data } = await lastValueFrom(
      this.httpService.post(
        `${this.MCGW_BASE_URL_SERVICE}/microgateway/mcgw-support-employee/1.0/v1/employee/detail/short-nik`,
        {
          short_nik: nik,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'x-client-id': this.MCGW_CLIENT_ID,
          },
        },
      ),
    );

    exceptionHandler(data);

    return data.data;
  }

  async getEmployeePTKDetailService(nik: string) {
    const token = await this.assetService.getOAuthToken();
    const { data } = await lastValueFrom(
      this.httpService.post(
        `${this.AGATA_BASE_URL}/migrasi/support/aralia/employees/detail`,
        {
          user_name: nik,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      ),
    );

    return data.data;
  }

  async getDataEmployee(agata: AgataHeaders) {
    const firstKarakterNik = agata.userId.substring(0, 1);
    const dataKaryawanInt = await this.getEmployeeDetailService(agata.userId);
    if (dataKaryawanInt === null) {
      this.logger.warn(`Users HCMS not found`);
      return false;
    }

    if (!dataKaryawanInt.employee.organization_unit_code) {
      this.logger.warn(`Users Tidak Memiliki Organisasi`);
      return false;
    }
    // Validasi nik Q
    if (
      firstKarakterNik == 'Q' &&
      parseInt(dataKaryawanInt.employee.grade_code) <= minGradeNikQ
    ) {
      // Karyawan internal
      this.logger.warn(`Users PKWT dengan Grade dibawah 10`);
      return false;
    }

    return dataKaryawanInt.employee;
  }
}
