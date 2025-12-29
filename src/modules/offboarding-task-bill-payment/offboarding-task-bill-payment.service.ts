import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  Inject,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';
import {
  pelunasanTagihanStatus,
  pelunasanTagihanType,
  positionCode,
} from 'src/shared/utils/constant';
import { Repository } from 'typeorm';
import { EmployeeService } from '../employee/employee.service';
import { HcEmployeeDetailDto } from '../hc-employee/dto/detail-hc-employee';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { OffboardingClaims } from '../offboarding-claims/entities/offboarding-claims.entity';
import { OffboardingClaimsService } from '../offboarding-claims/offboarding-claims.service';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import { CoreRahnLoanBillDto } from './dto/core-rahn-service.dto';
import { CreateOffboardingTaskBillPaymentDto } from './dto/create-offboarding-task-bill-payment.dto';
import { OffboardingTaskBillPayment } from './entities/offboarding-task-bill-payment.entity';
type HCDtoEmployeeWithOrganization = HcEmployeeDetailDto & {
  organization_name: string;
  job_grade_name: string;
};
export class OffboardingTaskBillPaymentService {
  constructor(
    @InjectRepository(SubmissionPhk)
    private readonly SubmissionPhkRepository: Repository<SubmissionPhk>,
    @InjectRepository(OffboardingTaskBillPayment)
    private readonly offboardingTaskBillPaymentRepository: Repository<OffboardingTaskBillPayment>,
    private readonly httpService: HttpService,
    private readonly cacheService: CacheService,
    private readonly employeeService: EmployeeService,
    private readonly employeeCommon: HcEmployeeService,
    private readonly offboardingClaimService: OffboardingClaimsService,
    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
  ) {}

  async create(
    createOffboardingTaskBillPaymentDto: OffboardingTaskBillPayment,
    agata: AgataHeaders,
  ) {
    await this.offboardingTaskBillPaymentRepository.insert({
      ...createOffboardingTaskBillPaymentDto,
    });

    return createOffboardingTaskBillPaymentDto;
  }

  async findAll(short_nik: string, page: number, limit: number) {
    const filter: any = {};

    if (short_nik) {
      filter.short_nik = short_nik;
    }

    return await paginate(
      this.SubmissionPhkRepository,
      { page, limit },
      {
        where: filter,
        order: { short_nik: 'asc' },
      },
    );
  }

  async findOne(id: string) {
    const data = await this.SubmissionPhkRepository.findOneBy({ id });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async save(
    createOffboardingTaskBillPaymentDto: CreateOffboardingTaskBillPaymentDto[],
    agata: AgataHeaders,
  ) {
    await this.offboardingTaskBillPaymentRepository.save(
      createOffboardingTaskBillPaymentDto as unknown as OffboardingTaskBillPayment[],
    );

    return createOffboardingTaskBillPaymentDto;
  }

  async findAllBySubmissionPhkId(submission_phk_id: string) {
    const data = await this.offboardingTaskBillPaymentRepository.find({
      where: { is_deleted: false, submission_phk_id },
      order: { submission_phk_id: 'asc' },
    });

    return data;
  }

  async upsertByShortNikSubmissionPhkIdAndPaymentName(
    mappedData: OffboardingTaskBillPayment[],
    taskBillPayment: OffboardingTaskBillPayment[],
  ) {
    const generateKey = (item: any) =>
      `${item.payment_name}-${item.submission_phk_id}-${item.payment_number}-${item.short_nik}`;

    const existingKeys = new Set(
      taskBillPayment.map((item) => generateKey(item)),
    );

    const toInsert = mappedData.filter((item) => {
      return !existingKeys.has(generateKey(item));
    });

    for (const item of toInsert) {
      await this.offboardingTaskBillPaymentRepository.insert(item);
    }
  }

  async updateStatus(id: string, isApproved: boolean, comment: string) {
    const offboardingTaskBillPayments =
      await this.offboardingTaskBillPaymentRepository.findOneBy({ id });
    if (!offboardingTaskBillPayments) {
      throw new NotFoundException(
        `Offboarding Task Bill Payment with id ${id} not found`,
      );
    }
    offboardingTaskBillPayments.status = isApproved ? 'completed' : 'rejected'; // Need confirmation
    offboardingTaskBillPayments.comment = comment;
    await this.offboardingTaskBillPaymentRepository.save(
      offboardingTaskBillPayments,
    );
  }

  async getPelunasanTagihan(submission_phk_id: string, agata: AgataHeaders) {
    try {
      const submission_phk = await this.SubmissionPhkRepository.findOne({
        where: { id: submission_phk_id },
      });

      if (!submission_phk) {
        throw new BadRequestException(
          `Submission PHK with submission_phk_id ${submission_phk_id} is not found`,
        );
      }

      const dataCore = await this.passionCoreIntegration(
        submission_phk.short_nik,
      );
      const offboardingClaims =
        await this.offboardingClaimService.getOffboardingClaims(
          submission_phk.short_nik,
        );

      const employee = await this.employeeService.findIntern(
        submission_phk.short_nik,
      );

      const kadepApproval = await this.employeeCommon.getEmployeeByPosition(
        positionCode.KADEP_APPROVAL,
        agata,
      );

      const mapEmployee = {
        nama: employee.name,
        nik: employee.short_nik,
        jabatan: employee.job_grade_name,
        unit_kerja: employee.organization_name,
        jabatan_leader: (
          kadepApproval as unknown as HCDtoEmployeeWithOrganization
        )?.grade_name,
        nama_leader: kadepApproval?.name,
        nik_leader: kadepApproval?.short_nik,
        unit_kerja_leader: (
          kadepApproval as unknown as HCDtoEmployeeWithOrganization
        ).organization_name,
      };

      const mappedOffboardingClaimsResult = offboardingClaims.map(
        (item: OffboardingClaims) => ({
          submission_phk_id: submission_phk?.id || null,
          short_nik: submission_phk.short_nik,
          bill_type_name: null,
          bill_type_code: null,
          payment_name: item.payment_name,
          payment_total: item.payment_total,
          payment_number: item.payment_number,
          repayment_method_name: null,
          repayment_method_code: null,
          payment_file: null,
          authority_payment_file: null,
          status: pelunasanTagihanStatus.UNPAID,
          is_deleted: false,
          bill_type: pelunasanTagihanType.GANTI_RUGI,
        }),
      );

      const mappedDataCore = dataCore.map((item: CoreRahnLoanBillDto) => ({
        submission_phk_id: submission_phk?.id || null,
        short_nik: submission_phk.short_nik,
        bill_type_name: null,
        bill_type_code: null,
        payment_name: item.namaProduk,
        payment_total: item.totalKewajiban,
        payment_number: item.nomorKontrak,
        repayment_method_name: null,
        repayment_method_code: null,
        payment_file: null,
        authority_payment_file: null,
        status: pelunasanTagihanStatus.UNPAID,
        is_deleted: false,
        bill_type: pelunasanTagihanType.PINJAMAN_INTERNAL,
      }));

      const taskBillPayment = await this.findAllBySubmissionPhkId(
        submission_phk?.id,
      );

      await this.upsertByShortNikSubmissionPhkIdAndPaymentName(
        [...mappedOffboardingClaimsResult, ...mappedDataCore],
        taskBillPayment,
      );

      const taskBillPaymentResult = await this.findAllBySubmissionPhkId(
        submission_phk?.id,
      );

      const mappedTaskBillPaymentResult = taskBillPaymentResult.map((item) => ({
        id: item.id,
        submission_phk_id: item.submission_phk_id,
        short_nik: item.short_nik,
        status: item.status,
        repaymentMethodName: item.repayment_method_name,
        repaymentMethodCode: item.repayment_method_code,
        paymentName: item.payment_name,
        paymentTotal: item.payment_total,
        payment_file: item.payment_file,
        paymentNumber: item.payment_number,
        kuasaLetter: item.authority_payment_file,
        billType: item.bill_type,
        employee: mapEmployee,
      }));

      const pinjamanInternalResult = mappedTaskBillPaymentResult.filter(
        (item) => item.billType === pelunasanTagihanType.PINJAMAN_INTERNAL,
      );

      const gantiRugiResult = mappedTaskBillPaymentResult.filter(
        (item) => item.billType === pelunasanTagihanType.GANTI_RUGI,
      );

      const ikatanDinasResult = mappedTaskBillPaymentResult.filter(
        (item) => item.billType === pelunasanTagihanType.IKATAN_DINAS,
      );

      const totalPayment = await this.calculateTotalPayment(
        taskBillPaymentResult,
      );

      return {
        pinjaman_internal: pinjamanInternalResult,
        ganti_rugi: gantiRugiResult,
        ikatan_dinas: ikatanDinasResult,
        sisa_tagihan: totalPayment,
      };
    } catch (error) {
      Logger.error({ error });
      if (error.response) {
        throw new InternalServerErrorException(`${error.response.message}`);
      } else if (error.request) {
        throw new NotFoundException('No response received from the server.');
      }

      throw new NotFoundException(`Unexpected error: ${error.message}`);
    }
  }

  async passionCoreIntegration(nik: string, type?: string) {
    const urlCoreKonvensional = `${process.env.CORE_SERVICE_RAHN_KON}/nasabah/portofolio/karyawan/${nik}`;
    const urlCoreSyariah = `${process.env.CORE_SERVICE_RAHN_SYA}/nasabah/portofolio/karyawan/${nik}`;

    const authHeader = `Basic ${process.env.CORE_SERVICE_BASIC_AUTH}`;
    const headers = { Authorization: authHeader };

    try {
      const [responseKonvensional, responseSyariah] = await Promise.all([
        this.httpService.axiosRef.get(urlCoreKonvensional, {
          headers,
          timeout: 5000,
        }),
        this.httpService.axiosRef.get(urlCoreSyariah, {
          headers,
          timeout: 5000,
        }),
      ]);

      const resultArray: any = [];

      if (responseKonvensional?.data?.data?.length > 0) {
        resultArray.push(...responseKonvensional.data.data);
      }

      if (responseSyariah?.data?.data?.length > 0) {
        resultArray.push(...responseSyariah.data.data);
      }

      return resultArray;
    } catch (error) {
      if (!type) {
        throw new InternalServerErrorException(
          `Error fetching data from core services: ${error.message}`,
        );
      }
      Logger.error(`Error fetching data from core services: ${error.message}`);
    }
  }

  async calculateTotalPayment(
    pelunasanTagihan: OffboardingTaskBillPayment[] = [],
    gantiRugi: OffboardingTaskBillPayment[] = [],
    ikatanDinas: OffboardingTaskBillPayment[] = [],
  ) {
    let totalPaymentLeft = 0;
    let totalPaymentPaid = 0;
    const resultTotalPaymentArray = [];
    const resultPaidPaymentArray = [];

    if (!pelunasanTagihan || pelunasanTagihan.length > 0) {
      resultTotalPaymentArray.push(...pelunasanTagihan);
    }

    if (gantiRugi && gantiRugi.length > 0) {
      resultTotalPaymentArray.push(...gantiRugi);
    }

    if (ikatanDinas && ikatanDinas.length > 0) {
      resultTotalPaymentArray.push(...ikatanDinas);
    }

    resultPaidPaymentArray.push(
      ...resultTotalPaymentArray.filter(
        (item) => item.status === pelunasanTagihanStatus.PAID,
      ),
    );

    resultTotalPaymentArray.forEach((item) => {
      if (item.payment_total) {
        totalPaymentLeft += Number(item.payment_total);
      }
    });

    resultPaidPaymentArray.forEach((item) => {
      if (item.payment_total) {
        totalPaymentPaid += Number(item.payment_total);
      }
    });

    return {
      jumlahSisaTagihan: `${totalPaymentLeft}`,
      jumlahTagihanSelesai: `${totalPaymentPaid}`,
    };
  }

  async getDetail(
    id: string,
    agata: AgataHeaders,
  ): Promise<OffboardingTaskBillPayment & { employee: any }> {
    const hasil = await this.offboardingTaskBillPaymentRepository.findOne({
      where: { id },
    });

    if (!hasil) {
      throw new NotFoundException(`Data with id ${id} not found`);
    }
    const employee = await this.employeeService.findIntern(hasil.short_nik);
    if (!employee) {
      throw new NotFoundException(`Data with id ${id} not found`);
    }

    const kadepApproval = await this.employeeCommon.getEmployeeByPosition(
      positionCode.KADEP_APPROVAL,
      agata,
    );

    const mapEmployee = {
      nama: employee.name,
      nik: employee.short_nik,
      jabatan: employee.job_grade_name,
      unit_kerja: employee.organization_name,
      nama_leader: kadepApproval?.name,
      nik_leader: kadepApproval?.short_nik,
      unit_kerja_leader: (
        kadepApproval as unknown as HCDtoEmployeeWithOrganization
      ).organization_name,
    };
    return { ...hasil, employee: mapEmployee as unknown as any };
  }
  async saveData(data: Partial<OffboardingTaskBillPayment>) {
    let uploaded = null;
    const id = data.id;
    const existing = await this.offboardingTaskBillPaymentRepository.findOneBy({
      id,
    });
    if (!existing) throw new NotFoundException(`Data with id ${id} not found`);

    if (data.status === 'UNPAID') data.status = 'PENDING';
    if (data.status === 'REJECTED') data.status = 'PENDING';
    if (data.repayment_method_code === 'cash' && data.payment_file) {
      uploaded = await this.minioService.uploadFile(
        data.payment_file as Express.Multer.File,
      );
      data.payment_file = uploaded;
    }

    const updated = this.offboardingTaskBillPaymentRepository.merge(
      existing,
      data,
    );
    return this.offboardingTaskBillPaymentRepository.save(updated);
  }

  async getPelunasanNonreturn(submission_phk_id: string, agata: AgataHeaders) {
    try {
      const submission_phk = await this.SubmissionPhkRepository.findOne({
        where: { id: submission_phk_id },
      });
      if (!submission_phk) {
        Logger.warn(`Submission PHK with id ${submission_phk_id} not found`);
        return null;
      }

      const dataCore = await this.passionCoreIntegration(
        submission_phk.short_nik,
        'progress',
      ).catch((err) => {
        Logger.error('passionCoreIntegration failed', err);
        return [];
      });

      const offboardingClaims = await this.offboardingClaimService
        .getOffboardingClaims(submission_phk.short_nik)
        .catch((err) => {
          Logger.error('getOffboardingClaims failed', err);
          return [];
        });

      const employee = await this.employeeService
        .findIntern(submission_phk.short_nik)
        .catch((err) => {
          Logger.error('findIntern failed', err);
          return null;
        });

      const kadepApproval = await this.employeeCommon
        .getEmployeeByPosition(positionCode.KADEP_APPROVAL, agata)
        .catch((err) => {
          Logger.error('getEmployeeByPosition failed', err);
          return null;
        });

      const mapEmployee =
        employee && kadepApproval
          ? {
              nama: employee.name,
              nik: employee.short_nik,
              jabatan: employee.job_grade_name,
              unit_kerja: employee.organization_name,
              jabatan_leader: (kadepApproval as any)?.grade_name,
              nama_leader: kadepApproval?.name,
              nik_leader: kadepApproval?.short_nik,
              unit_kerja_leader: (kadepApproval as any)?.organization_name,
            }
          : null;

      const mappedOffboardingClaims = offboardingClaims.map((item) => ({
        submission_phk_id: submission_phk.id,
        short_nik: submission_phk.short_nik,
        status: pelunasanTagihanStatus.UNPAID,
        payment_name: item.payment_name,
        payment_total: item.payment_total,
        payment_number: item.payment_number,
        bill_type: pelunasanTagihanType.GANTI_RUGI,
        is_deleted: false,
      }));

      const mappedDataCore = dataCore.map((item) => ({
        submission_phk_id: submission_phk.id,
        short_nik: submission_phk.short_nik,
        status: pelunasanTagihanStatus.UNPAID,
        payment_name: item.namaProduk,
        payment_total: item.totalKewajiban,
        payment_number: item.nomorKontrak,
        bill_type: pelunasanTagihanType.PINJAMAN_INTERNAL,
        is_deleted: false,
      }));

      const taskList = await this.findAllBySubmissionPhkId(
        submission_phk.id,
      ).catch((err) => {
        Logger.error('findAllBySubmissionPhkId failed', err);
        return [];
      });

      await this.upsertByShortNikSubmissionPhkIdAndPaymentName(
        [...mappedOffboardingClaims, ...mappedDataCore],
        taskList,
      ).catch((err) => {
        Logger.error('upsert failed', err);
      });

      const finalTasks = await this.findAllBySubmissionPhkId(
        submission_phk.id,
      ).catch((err) => {
        Logger.error('second findAll failed', err);
        return [];
      });

      const mappedResult = finalTasks.map((item) => ({
        id: item.id,
        submission_phk_id: item.submission_phk_id,
        short_nik: item.short_nik,
        status: item.status,
        repaymentMethodName: item.repayment_method_name,
        paymentName: item.payment_name,
        paymentTotal: item.payment_total,
        paymentNumber: item.payment_number,
        kuasaLetter: item.authority_payment_file,
        billType: item.bill_type,
        employee: mapEmployee,
      }));

      const pinjaman_internal = mappedResult.filter(
        (i) => i.billType === pelunasanTagihanType.PINJAMAN_INTERNAL,
      );
      const ganti_rugi = mappedResult.filter(
        (i) => i.billType === pelunasanTagihanType.GANTI_RUGI,
      );
      const ikatan_dinas = mappedResult.filter(
        (i) => i.billType === pelunasanTagihanType.IKATAN_DINAS,
      );

      const totalPayment = await this.calculateTotalPayment(finalTasks).catch(
        (err) => {
          Logger.error('calculateTotalPayment failed', err);
          return 0;
        },
      );

      return {
        pinjaman_internal,
        ganti_rugi,
        ikatan_dinas,
        sisa_tagihan: totalPayment,
      };
    } catch (error) {
      Logger.error('Unexpected error in getPelunasanTagihan', error);
      return [];
    }
  }

  async progressByPhk(id: string, agata: AgataHeaders) {
    let tagihanCore = null;
    try {
      tagihanCore = await this.getPelunasanNonreturn(id, agata);
    } catch (err) {
      tagihanCore = [];
      console.error('Error getPelunasanTagihan:', err);
    }
    console.log('tagihanCore', tagihanCore);

    const hasil = await this.offboardingTaskBillPaymentRepository.find({
      where: { submission_phk_id: id },
    });

    let result;
    if (!hasil) {
      result = true;
    } else {
      result =
        hasil.filter(
          (item) =>
            item.status === 'UNPAID' ||
            item.status === 'PENDING' ||
            item.status === 'REJECTED',
        ).length === 0;
    }
    return result;
  }
}
