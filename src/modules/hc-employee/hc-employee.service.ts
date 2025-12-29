import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { AxiosError } from 'axios';
import { catchError, firstValueFrom } from 'rxjs';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { SettingKeyEnum } from 'src/shared/utils/enum';
import { EmployeeService } from '../employee/employee.service';
import { SanctionService } from '../sanction/sanction.service';
import { SettingService } from '../settings/setting.service';
import { HcEmployeeDetailDto } from './dto/detail-hc-employee';
import {
  FilterHcEmployeeDto,
  FilterHcEmployeeOrganizationChildrenDto,
  FilterHcEmployeeOrganizationDto,
  FilterHcEmployeeParametersDto,
  FilterListAllHcEmployeeDto,
} from './dto/filter-hc-employee';
import { HcEmployeeDto } from './dto/hc-employee';
import { HcEmployeeChildDto } from './dto/hc-employee-child';
import { HcEmployeeCoupleDto } from './dto/hc-employee-couple';
import { HcEmployeeOrganizationDto } from './dto/hc-employee-organization.dto';
import { HcEmployeeParentDto } from './dto/hc-employee-parent';
import { HcEmployeeLeaderDefinitifDto } from './dto/hc-leader-definitif';
import { HcEmployeePositionDefinitifDto } from './dto/hc-position-definitif';

@Injectable()
export class HcEmployeeService {
  private readonly logger = new Logger(HcEmployeeService.name);
  private readonly context: string = 'hc-employee';
  constructor(
    private readonly httpService: HttpService,
    private readonly settingService: SettingService,
    private readonly cacheService: CacheService,
    @Inject(forwardRef(() => EmployeeService))
    private readonly employeeService: EmployeeService,
    @Inject(forwardRef(() => SanctionService))
    private readonly sanctionService: SanctionService,
  ) {}
  async getEmployeeByNik(
    nik: string,
    agata: AgataHeaders,
  ): Promise<HcEmployeeDetailDto> {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(
          `/employee/detail/short-nik`,
          {
            short_nik: nik,
          },
          {
            headers: {
              'x-user-id': agata.userId,
              'x-client-id': agata.clientId,
              'X-Request-ID': agata.reqId,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    if (responseData.data) {
      const sanction =
        await this.sanctionService.findByNikAndStatusApproved(nik);
      if (sanction) {
        responseData.data.employee = {
          ...responseData.data.employee,
          ethicsLhpp: sanction.lhpp,
        };
      } else {
        responseData.data.employee = {
          ...responseData.data.employee,
          ethicsLhpp: null,
        };
      }
    }

    return responseData.data?.employee;
  }

  async getAllEmployee(
    filter: FilterHcEmployeeDto,
    agata: AgataHeaders,
  ): Promise<any> {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(`/employee/list/parameters`, filter, {
          headers: {
            'x-user-id': agata.userId,
            'x-client-id': agata.clientId,
            'X-Request-ID': agata.reqId,
          },
        })
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );
    const data = responseData.data?.employee_list_current;
    const total = responseData.data?.totalRows;
    const limit = filter.limit;
    const page = filter.page;

    return {
      items: data ?? [],
      meta: {
        totalItems: total,
        itemCount: data ? data.length : 0,
        itemsPerPage: limit,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      },
    };
  }

  async getListAllEmployee(
    filter: FilterListAllHcEmployeeDto,
    agata: AgataHeaders,
  ): Promise<any> {
    filter.status_id = ['1'];

    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(`/employee/list/all/parameters`, filter, {
          headers: {
            'x-user-id': agata.userId,
            'x-client-id': agata.clientId,
            'X-Request-ID': agata.reqId,
          },
        })
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    const data = responseData.data?.employee_all_with_inactive;
    const total = responseData.data?.totalRows;
    const limit = filter.limit;
    const page = filter.page;

    return {
      items: data ?? [],
      meta: {
        totalItems: total,
        itemCount: data ? data.length : 0,
        itemsPerPage: limit,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      },
    };
  }

  async getEmployeeChild(
    nik: string,
    agata: AgataHeaders,
  ): Promise<HcEmployeeChildDto[]> {
    const params = {
      nik,
    };

    const cachedData: any = await this.cacheService.get(
      this.context + '-child',
      {
        params: params,
      },
    );

    if (cachedData) {
      return cachedData;
    }

    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(
          `/employee/history/child`,
          {
            short_nik: nik,
          },
          {
            headers: {
              'x-user-id': agata.userId,
              'x-client-id': agata.clientId,
              'X-Request-ID': agata.reqId,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    await this.cacheService.set(
      this.context + '-child',
      { params },
      responseData.data?.child_history,
    );

    return responseData.data?.child_history;
  }

  async getEmployeeCouple(
    nik: string,
    agata: AgataHeaders,
  ): Promise<HcEmployeeCoupleDto[]> {
    const params = {
      nik,
    };

    const cachedData: any = await this.cacheService.get(
      this.context + '-couple',
      {
        params: params,
      },
    );

    if (cachedData) {
      return cachedData;
    }

    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(
          `/employee/history/couple`,
          {
            short_nik: nik,
          },
          {
            headers: {
              'x-user-id': agata.userId,
              'x-client-id': agata.clientId,
              'X-Request-ID': agata.reqId,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    await this.cacheService.set(
      this.context + '-couple',
      { params },
      responseData.data?.couple_history,
    );

    return responseData.data?.couple_history;
  }
  async getEmployeeParent(
    nik: string,
    agata: AgataHeaders,
  ): Promise<HcEmployeeParentDto[]> {
    const params = {
      nik,
    };

    const cachedData: any = await this.cacheService.get(
      this.context + '-parent',
      {
        params: params,
      },
    );
    if (cachedData) {
      return cachedData;
    }

    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(
          `/employee/history/parent`,
          {
            short_nik: nik,
          },
          {
            headers: {
              'x-user-id': agata.userId,
              'x-client-id': agata.clientId,
              'X-Request-ID': agata.reqId,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    await this.cacheService.set(
      this.context + '-parent',
      { params },
      responseData.data?.parent_history,
    );

    return responseData.data?.parent_history;
  }

  async getAllAdminPusat(agata: AgataHeaders): Promise<HcEmployeeDto[]> {
    const adminPositionCodes = await this.settingService.findByKey(
      SettingKeyEnum.ADMIN_POSITION_CODE,
    );

    return this.getListAllEmployee(
      {
        page: 1,
        limit: 100,
        position_code: adminPositionCodes.map((item) => item.value),
      },
      agata,
    );
  }

  async getPositionDefinitifByNik(
    nik: string,
    agata: AgataHeaders,
  ): Promise<HcEmployeePositionDefinitifDto> {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(
          `/employee/detail/definitif-position/short-nik`,
          {
            short_nik: nik,
          },
          {
            headers: {
              'x-user-id': agata.userId,
              'x-client-id': agata.clientId,
              'X-Request-ID': agata.reqId,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );
    return responseData.data?.definitif_position_employee ?? {};
  }

  async getLeaderDefinitifByNik(
    nik: string,
    agata: AgataHeaders,
  ): Promise<HcEmployeeLeaderDefinitifDto> {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(
          `/employee/detail/definitif-leader/short-nik`,
          {
            short_nik: nik,
          },
          {
            headers: {
              'x-user-id': agata.userId,
              'x-client-id': agata.clientId,
              'X-Request-ID': agata.reqId,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );
    return responseData.data?.definitif_leader_employee ?? {};
  }

  async getEmployeeKtpNik(nik: string, agata: AgataHeaders) {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(
          `/employee/detail/employee/ktp-nik`,
          {
            short_nik: nik,
          },
          {
            headers: {
              'x-user-id': agata.userId,
              'x-client-id': agata.clientId,
              'X-Request-ID': agata.reqId,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );
    return responseData.data?.ktp.ktp_nik ?? {};
  }
  async getEmployeeByPosition(
    nik: string,
    agata: AgataHeaders,
  ): Promise<HcEmployeeDetailDto> {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(
          `/employee/list/parameters`,
          {
            page: 1,
            limit: 5,
            position_code: [nik],
          },
          {
            headers: {
              'x-user-id': agata.userId,
              'x-client-id': agata.clientId,
              'X-Request-ID': agata.reqId,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    if (
      !responseData.data ||
      responseData.data?.employee_list_current?.length === 0
    ) {
      this.logger.error(`No employee found with position code: ${nik}`);
      throw new BadRequestException(
        `No employee found with position code: ${nik}`,
      );
    }
    return responseData.data?.employee_list_current[0];
  }

  async getEmployeeListParameters(
    dto: FilterHcEmployeeParametersDto,
    agata: AgataHeaders,
  ): Promise<HcEmployeeDetailDto[]> {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(`/employee/list/parameters`, dto, {
          headers: {
            'x-user-id': agata.userId,
            'x-client-id': agata.clientId,
            'X-Request-ID': agata.reqId,
          },
        })
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    if (
      !responseData.data ||
      responseData.data?.employee_list_current?.length === 0
    ) {
      this.logger.error(`No employee found`);
      throw new BadRequestException(`No employee found`);
    }
    return responseData.data?.employee_list_current;
  }

  async getEmployeeByOrganization(
    dto: FilterHcEmployeeOrganizationDto,
    agata: AgataHeaders,
  ): Promise<HcEmployeeOrganizationDto[]> {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(`/hc/list/organization`, dto, {
          headers: {
            'x-user-id': agata.userId,
            'x-client-id': agata.clientId,
            'X-Request-ID': agata.reqId,
          },
        })
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    if (!responseData.data || responseData.data?.organization?.length === 0) {
      this.logger.error(`No organization found`);
      throw new BadRequestException(`No organization found`);
    }
    return responseData.data?.organization;
  }

  async getEmployeeByOrganizationChildren(
    dto: FilterHcEmployeeOrganizationChildrenDto,
    agata: AgataHeaders,
  ): Promise<HcEmployeeOrganizationDto[]> {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(`/hc/list/organization/parent-code`, dto, {
          headers: {
            'x-user-id': agata.userId,
            'x-client-id': agata.clientId,
            'X-Request-ID': agata.reqId,
          },
        })
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    if (!responseData.data || responseData.data?.organization?.length === 0) {
      this.logger.error(`No organization found`);
      throw new BadRequestException(`No organization found`);
    }
    return responseData.data?.organization;
  }

  async getEmployeeByCurrentOrganization(
    nik: string,
    agata: AgataHeaders,
  ): Promise<HcEmployeeDetailDto> {
    const { data: responseData } = await firstValueFrom(
      this.httpService
        .post(
          `/employee/detail/current-organization`,
          {
            short_nik: nik,
          },
          {
            headers: {
              'x-user-id': agata.userId,
              'x-client-id': agata.clientId,
              'X-Request-ID': agata.reqId,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            throw new BadRequestException(error);
          }),
        ),
    );

    if (!responseData.data?.employee_current_organization) {
      this.logger.error(`No employee found with position code: ${nik}`);
      throw new BadRequestException(
        `No employee found with position code: ${nik}`,
      );
    }

    return responseData.data?.employee_current_organization;
  }
}
