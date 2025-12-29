import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AxiosError } from 'axios';
import {
  catchError,
  defaultIfEmpty,
  firstValueFrom,
  of,
  take,
  throwError,
} from 'rxjs';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import {
  DearisReturnAssetsStatus,
  ReturnAssetsDearisStatus,
} from 'src/shared/utils/enum';
import { Repository } from 'typeorm';
import { Employee } from '../employee/entities/employee.entity';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { OffboardingTaskReturnAssets } from '../offboarding-task-return-assets/entities/offboarding-task-return-assets.entity';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import {
  ReturnAssetsDetailEmployeeDto,
  ReturnAssetsDetailEmployeeResponseDto,
} from './dto/return-assets-detail-employee.dto';
import { ReturnAssetsDetailDto } from './dto/return-assets-detail.dto';
import { ReturnAssetsSubmissionPhkDto } from './dto/return-assets-submission-phk.dto';

@Injectable()
export class ReturnAssetsService {
  private readonly logger = new Logger(ReturnAssetsService.name);
  private readonly basicUsername =
    process.env.BASIC_AUTH_USERNAME_DEARIS || 'dearis_dev';
  private readonly basicPassword =
    process.env.BASIC_AUTH_PASSWORD_DEARIS || 'dearis_dev';

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,

    @InjectRepository(SubmissionPhk)
    private readonly submissionPhkRepository: Repository<SubmissionPhk>,

    @InjectRepository(OffboardingTaskReturnAssets)
    private readonly OffboardingTaskReturnAssets: Repository<OffboardingTaskReturnAssets>,

    private readonly employeeHC: HcEmployeeService,
  ) {}

  private getBasicAuth(): string {
    return Buffer.from(`${this.basicUsername}:${this.basicPassword}`).toString(
      'base64',
    );
  }

  async findAll(
    { submission_phk_id }: ReturnAssetsSubmissionPhkDto,
    agata: AgataHeaders,
  ): Promise<ReturnAssetsDetailEmployeeDto> {
    const submissionPhk = await this.submissionPhkRepository.findOne({
      where: { id: submission_phk_id },
      relations: ['employee'],
    });

    const { employee, short_nik } = submissionPhk || {};

    if (!employee) {
      this.logger.error(`Employee with short_nik ${short_nik} not found`);
      throw new BadRequestException(
        `Employee with short_nik ${short_nik} not found`,
      );
    }

    const { status, branch_code } = employee;

    const assets = await firstValueFrom(
      this.httpService
        .post(
          `/shared/inventory-users/nik`,
          {
            nik: short_nik,
            prevBranchCode: branch_code,
            userStatus: status,
            type: ReturnAssetsDearisStatus.RESIGN,
          },
          {
            headers: {
              'x-client-id': agata.clientId,
              'x-user-id': agata.userId,
              'X-Request-ID': agata.reqId,
              Authorization: `Basic ${this.getBasicAuth()}`,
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

    const dearisAssets: ReturnAssetsDetailEmployeeResponseDto =
      assets.data?.data || {};

    if (
      Array.isArray(dearisAssets.inventories) &&
      dearisAssets.inventories.length > 0
    ) {
      await Promise.all(
        dearisAssets.inventories.map(async (asset) => {
          const existingTask = await this.OffboardingTaskReturnAssets.findOne({
            where: { serial_number: asset.serialNumber },
          });

          const taskData = this.OffboardingTaskReturnAssets.create({
            submission_phk_id: submissionPhk.id,
            short_nik: submissionPhk.short_nik,
            asset_name: asset.model,
            asset_type: asset.AssetType,
            date: asset?.returnedDate || null,
            status: asset.status as DearisReturnAssetsStatus,
            serial_number: asset.serialNumber,
            specification: asset.specification,
          });

          if (!existingTask) {
            await this.OffboardingTaskReturnAssets.save(taskData);
          } else {
            await this.OffboardingTaskReturnAssets.update(
              existingTask.id,
              taskData,
            );
          }
        }),
      );
    }

    return {
      ...submissionPhk,
      start_date: submissionPhk?.start_date,
      skPhkFile: submissionPhk?.skPhkFile ?? null,
      nik: dearisAssets.nik,
      email: dearisAssets.email,
      branchCode: dearisAssets.branchCode,
      organization: dearisAssets.organization,
      position: dearisAssets.position,
      inventories: dearisAssets.inventories,
      employee: {
        short_nik: employee.short_nik,
        long_nik: employee.long_nik,
        name: employee.name ?? '',
        person_grade_name: employee.person_grade_name,
        job_grade_code: employee.job_grade_code,
        job_grade_name: employee.job_grade_name,
        working_periode: employee.working_periode,
        branch_code: employee.branch_code,
        branch_name: employee.branch_name,
        organization_code: employee.organization_code,
        organization_name: employee.organization_name,
        position_code: employee.position_code,
        position_name: employee.position_name ?? null,
      },
    };
  }
  async findIntern(id: string, agata: AgataHeaders, type?: string) {
    const submissionPhk = await this.submissionPhkRepository.findOne({
      where: { id },
    });
    const { short_nik } = submissionPhk || {};
    const employee = await this.employeeHC.getEmployeeByNik(short_nik, agata);
    const { status, branch_code } = employee;

    const assets = await firstValueFrom(
      this.httpService
        .post(
          `/shared/inventory-users/nik`,
          {
            nik: short_nik,
            prevBranchCode: branch_code,
            userStatus: status,
            type: ReturnAssetsDearisStatus.RESIGN,
          },
          {
            headers: {
              'x-client-id': agata.clientId,
              'x-user-id': agata.userId,
              'X-Request-ID': agata.reqId,
              Authorization: `Basic ${this.getBasicAuth()}`,
            },
          },
        )
        .pipe(
          catchError((error: AxiosError) => {
            this.logger.error(error?.response?.data);
            if (!type) {
              return throwError(() => new BadRequestException(error));
            }
            return of({ data: { data: { inventories: [] } } });
          }),
          defaultIfEmpty({ data: { data: { inventories: [] } } }),
          take(1),
        ),
    );

    const dearisAssets: ReturnAssetsDetailEmployeeResponseDto =
      assets.data?.data || {};

    return {
      submission_phk_id: submissionPhk.id,
      short_nik: submissionPhk.short_nik,
      inventories: dearisAssets.inventories || [],
    };
  }

  async findBySerialNumber(
    serial_number: string,
    agata: AgataHeaders,
  ): Promise<ReturnAssetsDetailDto> {
    const assets = await firstValueFrom(
      this.httpService
        .get(`/shared/inventory-users/serial-number/${serial_number}`, {
          headers: {
            'x-client-id': agata.clientId,
            'x-user-id': agata.userId,
            'X-Request-ID': agata.reqId,
            Authorization: `Basic ${this.getBasicAuth()}`,
          },
        })
        .pipe(
          catchError((error: AxiosError) => {
            return handleAxiosError(error);
          }),
        ),
    );
    return assets.data?.data;
  }
}

function handleAxiosError(error: AxiosError<unknown, any>) {
  const data = error?.response?.data as
    | { responseCode?: string; responseDesc?: string }
    | undefined;
  const responseDesc =
    data?.responseDesc ||
    error.message ||
    'An error occurred while processing the request';
  const errorMessage = responseDesc;

  const logger = new Logger('ReturnAssetsService DEARIS');
  logger.error(errorMessage, JSON.stringify(error?.response?.data));

  return throwError(() => new BadRequestException(errorMessage));
}
