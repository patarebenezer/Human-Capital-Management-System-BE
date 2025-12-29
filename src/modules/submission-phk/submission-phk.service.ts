import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { ApprovalSubmissionPhk } from 'src/modules/approval-submission-phk/entities/approval-submission-phk.entity';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { ICurrentUser } from 'src/shared/interface/current-user.interface';
import {
  BsreService,
  BsreServiceToken,
} from 'src/shared/services/bsre/bsre.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';
import { eventNames } from 'src/shared/utils/constant';
import {
  BsreHalamanEnum,
  BsreTampilanEnum,
  HistoryApprovalSubmissionPhkEnum,
  PengajuEnum,
  PhkCategoryCodeEnum,
  PhkCategoryNameEnum,
  PhkTypeCodeEnum,
  PhkTypeNameEnum,
  StatusApproval,
  SubmissionPhkAbsenStatusEnum,
  SubmissionPhkStatus,
  UserRole,
} from 'src/shared/utils/enum';
import { FindOptionsWhere, ILike, In, Repository } from 'typeorm';
import { Transactional } from 'typeorm-transactional';
import { ApprovalSubmissionPhkService } from '../approval-submission-phk/approval-submission-phk.service';
import { ConfigApprovalLetterPhkService } from '../config-approval-letter-phk/config-approval-letter-phk.service';
import { DraftSettingService } from '../draft-settings/draft-settings.service';
import { EmployeeChildService } from '../employee-child/employee-child.service';
import { EmployeeChild } from '../employee-child/entities/employee-child.entity';
import { EmployeeCoupleService } from '../employee-couple/employee-couple.service';
import { EmployeeCouple } from '../employee-couple/entities/employee-couple.entity';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { EthicsLhpp } from '../ethics-lhpp/entities/ethics-lhpp.entity';
import { HcEmployeeDetailDto } from '../hc-employee/dto/detail-hc-employee';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { HistorySubmissionPhkService } from '../history-submission-phk/history-submission-phk.service';
import { OffBoardingTaskService } from '../offboarding/offboarding-task.service';
import { SettingService } from '../settings/setting.service';
import { SubmissionPhkAbsenApprovalEvent } from '../submission-phk-absen/event/submission-phk-absen-approval.event.dto';
import { SubmissionPhkAbsenService } from '../submission-phk-absen/submission-phk-absen.service';
import { SubmissionPhkCourtService } from '../submission-phk-criminal-court/submission-phk-criminal-court.service';
import { SubmissionPhkDetainedService } from '../submission-phk-detained/submission-phk-detained.service';
import { SubmissionPhkDieService } from '../submission-phk-die/submission-phk-die.service';
import { SubmissionPhkRetireService } from '../submission-phk-retire/submission-phk-retire.service';
import { SubmissionPhkSickService } from '../submission-phk-sick/submission-phk-sick.service';
import { SubmissionPhkViolationService } from '../submission-phk-violation/submission-phk-violation.service';
import { UpdateTembusanDto } from '../tembusan/dto/update-tembusan.dto';
import { TembusanService } from '../tembusan/tembusan.service';
import { CreateSubmissionPhkSubmissionPhkCourtDto } from './dto/create-submission-phk-criminal-court.dto';
import { CreateSubmissionPhkSubmissionPhkDetainedDto } from './dto/create-submission-phk-criminal-detained.dto';
import { CreateSubmissionPhkSubmissionPhkDieDto } from './dto/create-submission-phk-die.dto';
import { CreateSubmissionPhkSubmissionPhkViolationDto } from './dto/create-submission-phk-violation.dto';
import { CreateSubmissionPhkDto } from './dto/create-submission-phk.dto';
import { FindApprovalSubmissionPhk } from './dto/find-approval-submission-phk.dto';
import { FindSubmissionPhkExitTrackingDto } from './dto/find-submission-phk-exit-process.dto';
import { SendSkPhkDto } from './dto/send-sk-phk.dto';
import { SendSuratPhkDto } from './dto/send-surat-phk.dto';
import { SubmissionPhk } from './entities/submission-phk.entity';
import { SubmissionPhkAllAdminEvent } from './event/submission-phk-all-admin.event';
import { SubmissionPhkSendApprovalEvent } from './event/submission-phk-send-approval.event';
import { SubmissionPhkSendEvent } from './event/submission-phk-send.event';

@Injectable()
export class SubmissionPhkService {
  constructor(
    @InjectRepository(SubmissionPhk)
    private readonly SubmissionPhkRepository: Repository<SubmissionPhk>,
    private readonly hcEmployeeService: HcEmployeeService,
    private readonly cacheService: CacheService,
    private readonly approvalSubmissionPhkService: ApprovalSubmissionPhkService,
    private readonly eventEmitter: EventEmitter2,
    private readonly submissionPhkDetainedService: SubmissionPhkDetainedService,
    private readonly submissionPhkDieService: SubmissionPhkDieService,
    private readonly submissionPhkCourtService: SubmissionPhkCourtService,
    private readonly submissionPhkViolationService: SubmissionPhkViolationService,
    private readonly submissionPhkSickService: SubmissionPhkSickService,
    private readonly submissionPhkRetireService: SubmissionPhkRetireService,
    @Inject(forwardRef(() => SubmissionPhkAbsenService))
    private readonly submissionPhkAbsenService: SubmissionPhkAbsenService,
    private readonly tembusan: TembusanService,
    private readonly employee: EmployeeService,
    private readonly employeeChildService: EmployeeChildService,
    private readonly employeeCoupleService: EmployeeCoupleService,
    private readonly configApprovalLetterPhkService: ConfigApprovalLetterPhkService,
    private readonly historySubmissionPhkService: HistorySubmissionPhkService,

    @Inject(forwardRef(() => OffBoardingTaskService))
    private readonly offboardingDetailService: OffBoardingTaskService,
    private readonly draftSettingService: DraftSettingService,
    private readonly settingService: SettingService,
    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
    @Inject(BsreServiceToken)
    private readonly bsreService: BsreService,
  ) {}

  async create(
    createSubmissionPhkDto: CreateSubmissionPhkDto,
    agata: AgataHeaders,
  ) {
    const employee = await this.getHcEmployeeData(
      createSubmissionPhkDto.short_nik,
      agata,
    );

    if (!employee) {
      throw new NotFoundException(
        `Employee with short_nik ${createSubmissionPhkDto.short_nik} not found in HC`,
      );
    }

    const employeeLeader = await this.getHcEmployeeData(
      employee.leader_code,
      agata,
    );

    if (!employeeLeader) {
      throw new NotFoundException(
        `Employee leader with short_nik ${employee.leader_code} not found in HC`,
      );
    }

    const submissionPhk = this.SubmissionPhkRepository.create(
      createSubmissionPhkDto,
    );

    const employeeCorporateBandCode =
      await this.settingService.findCorporateBandCodeByGrade(
        employee.grade_code,
      );
    if (!employeeCorporateBandCode) {
      throw new NotFoundException(
        `Employee corporate band code with grade ${employee.grade_code} not found`,
      );
    }

    const submitter = await this.getHcEmployeeData(agata.userId, agata);

    submissionPhk.corporate_band_code = employeeCorporateBandCode.key;
    submissionPhk.job_grade_code = employee.grade_code;
    submissionPhk.leader_nik = employeeLeader.short_nik;
    submissionPhk.indirect_leader_nik = employeeLeader.leader_code;
    submissionPhk.region = employee.payroll_area_name;

    const savedSubmissionPhk =
      await this.SubmissionPhkRepository.save(submissionPhk);

    await this.historySubmissionPhkService.createSubmissionHistory({
      submissionPhkId: savedSubmissionPhk.id,
      createdBy: { shortNik: submitter.short_nik, name: submitter.name },
      status: HistoryApprovalSubmissionPhkEnum.DIKIRIM,
    });

    return savedSubmissionPhk;
  }

  @Transactional()
  async createSubmissionPhkDie(
    dto: CreateSubmissionPhkSubmissionPhkDieDto,
    agata: AgataHeaders,
    files: {
      dokumenAktaKematianFiles?: Express.Multer.File[];
      skPhkFiles?: Express.Multer.File[];
    },
  ) {
    dto.submissionPhk.submission_phk_type_code = PhkTypeCodeEnum.PHK_MENINGGAL;
    dto.submissionPhk.submission_phk_type_name =
      PhkTypeNameEnum.MENINGGAL_DUNIA;

    dto.submissionPhk.submission_phk_category_code =
      PhkCategoryCodeEnum.INVOLUNTARY;
    dto.submissionPhk.submission_phk_category_name =
      PhkCategoryNameEnum.INVOLUNTARY;

    dto.submissionPhk.applicant = PengajuEnum.ADMIN;

    const skPhkFile = files.skPhkFiles?.length
      ? await this.minioService.uploadFile(files.skPhkFiles[0])
      : null;

    const submissionPhk = await this.create(
      {
        ...dto.submissionPhk,
        submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_1_SURAT_PHK,
        skPhkFile: skPhkFile,
      },
      agata,
    );

    const deathCertificateDocument = files.dokumenAktaKematianFiles?.length
      ? await this.minioService.uploadFile(files.dokumenAktaKematianFiles[0])
      : null;

    await this.submissionPhkDieService.create({
      ...dto.submissionPhk,
      ...dto.submissionPhkDie,
      submissionPhkId: submissionPhk.id,
      submissionPhk,
      shortNik: submissionPhk.short_nik,
      deathCertificateDocument,
    });
    if (dto.employeeChilds && dto.employeeChilds.length > 0) {
      await this.employeeChildService.createBulk(dto.employeeChilds);
    }
    await this.employeeCoupleService.create(dto.employeeCouple);
    const validTembusan = dto.tembusan?.filter((item) => item != null) || [];
    if (validTembusan.length > 0) {
      await this.tembusan.createBulk(
        dto.tembusan.map((item) => ({
          ...item,
          submissionPhk,
          submissionPhkId: submissionPhk.id,
        })),
      );
    }

    const hcEmployeeDetail = await this.getHcEmployeeData(
      submissionPhk.short_nik,
      agata,
    );

    await this.employee.create(
      HcEmployeeDetailDto.mapToCreateEmployeeDto(hcEmployeeDetail),
    );

    const approvers = await this.getApproversData(submissionPhk, agata);

    approvers.forEach((item, i) => {
      this.approvalSubmissionPhkService.create({
        positionCode: item.position_code,
        shortNik: item.short_nik,
        submissionPhkId: submissionPhk.id,
        sequenceNumber: i + 1,
      });
    });

    this.eventEmitter.emit(
      eventNames.submissionPhkApproval,
      new SubmissionPhkSendApprovalEvent(submissionPhk, approvers[0]),
    );

    return submissionPhk;
  }

  @Transactional()
  async createSubmissionPhkCourt(
    dto: CreateSubmissionPhkSubmissionPhkCourtDto,
    agata: AgataHeaders,
    files: {
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    dto.submissionPhk.submission_phk_type_code =
      PhkTypeCodeEnum.PHK_PENGADILAN_PIDANA;
    dto.submissionPhk.submission_phk_type_name =
      PhkTypeNameEnum.DIPUTUS_BERSALAH_PENGADILAN_PIDANA;

    dto.submissionPhk.submission_phk_category_code =
      PhkCategoryCodeEnum.INVOLUNTARY;
    dto.submissionPhk.submission_phk_category_name =
      PhkCategoryNameEnum.INVOLUNTARY;

    dto.submissionPhk.applicant = PengajuEnum.ADMIN;

    const skPhkFile = files.skPhkFiles.length
      ? await this.minioService.uploadFile(files.skPhkFiles[0])
      : null;

    const submissionPhk = await this.create(
      {
        ...dto.submissionPhk,
        submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_1_SURAT_PHK,
        skPhkFile,
      },
      agata,
    );

    const indictmentLetter = files.indictmentLetterFiles.length
      ? await this.minioService.uploadFile(files.indictmentLetterFiles[0])
      : null;

    await this.submissionPhkCourtService.create({
      ...dto.submissionPhk,
      ...dto.submissionPhkCourt,
      submissionPhkId: submissionPhk.id,
      submissionPhk,
      shortNik: submissionPhk.short_nik,
      indictmentLetter,
    });
    const validTembusan = dto.tembusan?.filter((item) => item != null) || [];
    if (validTembusan.length > 0) {
      await this.tembusan.createBulk(
        dto.tembusan.map((item) => ({
          ...item,
          submissionPhk,
          submissionPhkId: submissionPhk.id,
        })),
      );
    }

    const hcEmployeeDetail = await this.getHcEmployeeData(
      submissionPhk.short_nik,
      agata,
    );

    await this.employee.create(
      HcEmployeeDetailDto.mapToCreateEmployeeDto(hcEmployeeDetail),
    );

    const approvers = await this.getApproversData(submissionPhk, agata);

    approvers.forEach((item, i) => {
      this.approvalSubmissionPhkService.create({
        positionCode: item.position_code,
        shortNik: item.short_nik,
        submissionPhkId: submissionPhk.id,
        sequenceNumber: i + 1,
      });
    });

    this.eventEmitter.emit(
      eventNames.submissionPhkApproval,
      new SubmissionPhkSendApprovalEvent(submissionPhk, approvers[0]),
    );

    return submissionPhk;
  }

  @Transactional()
  async createSubmissionPhkViolation(
    dto: CreateSubmissionPhkSubmissionPhkViolationDto,
    agata: AgataHeaders,
    files: {
      skPhkFiles?: Express.Multer.File[];
    },
  ) {
    dto.submissionPhk.submission_phk_type_code =
      PhkTypeCodeEnum.PHK_PELANGGARAN;
    dto.submissionPhk.submission_phk_type_name =
      PhkTypeNameEnum.PELANGGARAN_BERSIFAT_MENDESAK;

    dto.submissionPhk.submission_phk_category_code =
      PhkCategoryCodeEnum.INVOLUNTARY;
    dto.submissionPhk.submission_phk_category_name =
      PhkCategoryNameEnum.INVOLUNTARY;

    dto.submissionPhk.applicant = PengajuEnum.ADMIN;

    const skPhkFile = files?.skPhkFiles?.length
      ? await this.minioService.uploadFile(files.skPhkFiles[0])
      : null;

    const submissionPhk = await this.create(
      {
        ...dto.submissionPhk,
        submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_1_SURAT_PHK,
        skPhkFile,
      },
      agata,
    );

    await this.submissionPhkViolationService.create({
      ...dto.submissionPhk,
      ...dto.submissionPhkViolation,
      submissionPhkId: submissionPhk.id,
      submissionPhk,
      shortNik: submissionPhk.short_nik,
    });
    const validTembusan = dto.tembusan?.filter((item) => item != null) || [];
    if (validTembusan.length > 0) {
      await this.tembusan.createBulk(
        dto.tembusan.map((item) => ({
          ...item,
          submissionPhk,
          submissionPhkId: submissionPhk.id,
        })),
      );
    }

    const hcEmployeeDetail = await this.getHcEmployeeData(
      submissionPhk.short_nik,
      agata,
    );

    await this.employee.create(
      HcEmployeeDetailDto.mapToCreateEmployeeDto(hcEmployeeDetail),
    );

    const approvers = await this.getApproversData(submissionPhk, agata);

    approvers.forEach((item, i) => {
      this.approvalSubmissionPhkService.create({
        positionCode: item.position_code,
        shortNik: item.short_nik,
        submissionPhkId: submissionPhk.id,
        sequenceNumber: i + 1,
      });
    });

    this.eventEmitter.emit(
      eventNames.submissionPhkApproval,
      new SubmissionPhkSendApprovalEvent(submissionPhk, approvers[0]),
    );

    return submissionPhk;
  }

  @Transactional()
  async createSubmissionPhkDetained(
    dto: CreateSubmissionPhkSubmissionPhkDetainedDto,
    agata: AgataHeaders,
    files: {
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    dto.submissionPhk.submission_phk_type_code =
      PhkTypeCodeEnum.PHK_DITAHAN_PENJARA;
    dto.submissionPhk.submission_phk_type_name =
      PhkTypeNameEnum.DITAHAN_PIHAK_BERWAJIB;

    dto.submissionPhk.applicant = PengajuEnum.ADMIN;

    dto.submissionPhk.submission_phk_category_code =
      PhkCategoryCodeEnum.INVOLUNTARY;
    dto.submissionPhk.submission_phk_category_name =
      PhkCategoryNameEnum.INVOLUNTARY;

    const skPhkFile = files.skPhkFiles.length
      ? await this.minioService.uploadFile(files.skPhkFiles[0])
      : null;

    const submissionPhk = await this.create(
      {
        ...dto.submissionPhk,
        submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_1_SURAT_PHK,
        skPhkFile: skPhkFile,
      },
      agata,
    );

    const indictmentLetter = files.indictmentLetterFiles.length
      ? await this.minioService.uploadFile(files.indictmentLetterFiles[0])
      : null;

    await this.submissionPhkDetainedService.create({
      ...dto.submissionPhk,
      ...dto.submissionPhkDetained,
      submissionPhkId: submissionPhk.id,
      submissionPhk,
      shortNik: submissionPhk.short_nik,
      indictmentLetter: indictmentLetter,
    });
    const validTembusan = dto.tembusan?.filter((item) => item != null) || [];
    if (validTembusan.length > 0) {
      await this.tembusan.createBulk(
        dto.tembusan.map((item) => ({
          ...item,
          submissionPhk,
          submissionPhkId: submissionPhk.id,
        })),
      );
    }

    await this.getHcEmployeeData(submissionPhk.short_nik, agata);

    const approvers = await this.getApproversData(submissionPhk, agata);

    approvers.forEach((item, i) => {
      this.approvalSubmissionPhkService.create({
        positionCode: item.position_code,
        shortNik: item.short_nik,
        submissionPhkId: submissionPhk.id,
        sequenceNumber: i + 1,
      });
    });

    this.eventEmitter.emit(
      eventNames.submissionPhkApproval,
      new SubmissionPhkSendApprovalEvent(submissionPhk, approvers[0]),
    );

    return submissionPhk;
  }

  @Transactional()
  async sendSkPhkFile(
    id: string,
    skPhkFile: Express.Multer.File,
    dto: SendSkPhkDto,
    agata: AgataHeaders,
    evidenceFile?: Express.Multer.File,
  ) {
    const submissionPhk = await this.SubmissionPhkRepository.findOneBy({ id });

    if (!submissionPhk) {
      throw new NotFoundException(`Submission PHK not found`);
    }

    if (
      ![
        SubmissionPhkStatus.SK_PHK_BELUM_DIBUAT,
        SubmissionPhkStatus.SURAT_PHK_DITOLAK,
      ].includes(submissionPhk.submissionStatus)
    ) {
      throw new BadRequestException(
        'Status Submission PHK not SK_PHK_BELUM_DIBUAT or SURAT_PHK_DITOLAK',
      );
    }

    // cek dan simpan tanggal lama sebelum update
    const oldTerminationDate = submissionPhk?.start_date;

    // Update sesuai tipe PHK
    if (submissionPhk.submission_phk_type_code === PhkTypeCodeEnum.PHK_SAKIT) {
      await this.submissionPhkSickService.updateBySubmissionPhkId(
        submissionPhk.id,
        { ...dto.submissionPhkSick },
      );
    } else if (
      submissionPhk.submission_phk_type_code === PhkTypeCodeEnum.PHK_PENSIUN
    ) {
      await this.submissionPhkRetireService.updateBySubmissionPhkId(
        submissionPhk.id,
        { ...dto.submissionPhkRetire },
      );
    } else if (
      submissionPhk.submission_phk_type_code === PhkTypeCodeEnum.PHK_MANGKIR
    ) {
      await this.submissionPhkAbsenService.updateBySubmissionPhkId(
        submissionPhk.id,
        { ...dto.submissionPhkAbsen },
      );
    }

    const validTembusan = dto.tembusan?.filter((item) => item != null) || [];
    await this.reassignTembusan(submissionPhk, validTembusan);

    const skPhkFileUrl = await this.minioService.uploadFile(skPhkFile);
    let evidenceFileUrl: string | null = null;

    if (evidenceFile) {
      evidenceFileUrl = await this.minioService.uploadFile(evidenceFile);
    }

    // update data submission
    await this.SubmissionPhkRepository.update(id, {
      ...dto.submissionPhk,
      skPhkFile: skPhkFileUrl,
      evidenceFile: evidenceFileUrl,
      submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_1_SURAT_PHK,
    });

    // ambil data terbaru setelah update
    const updatedSubmissionPhk = await this.SubmissionPhkRepository.findOneBy({
      id,
    });

    // trigger event hanya jika tanggal PHK berubah
    const newTerminationDate = updatedSubmissionPhk?.start_date; // masih harus dipastikan
    const hasTerminationDateChanged =
      oldTerminationDate &&
      newTerminationDate &&
      new Date(oldTerminationDate).getTime() !==
        new Date(newTerminationDate).getTime();

    const employee = await this.employee.findLeaderEmailByNik(
      submissionPhk.short_nik,
      agata,
    );
    const leader = await this.employee.findLeaderEmailByNik(
      employee.leader_code,
      agata,
    );
    if (hasTerminationDateChanged && submissionPhk?.short_nik) {
      this.eventEmitter.emit(eventNames.terminationDateChange, {
        employee: {
          ...submissionPhk,
          employeeEmail: employee?.email,
          leaderEmail: leader?.email,
        },
        evidenceFile,
      });
    }

    // proses approval selanjutnya
    const approver = await this.configApprovalLetterPhkService.find({
      corporateBandCode: submissionPhk.corporate_band_code,
      submissionPhkTypeCode:
        submissionPhk.submission_phk_type_code as PhkTypeCodeEnum,
      sequenceApprovalNumber: 1,
    });

    if (!approver.length) {
      throw new BadRequestException('Approver not found');
    }

    const approverHcEmployee = await this.hcEmployeeService.getListAllEmployee(
      {
        position_code: [approver[0].positionCode],
        limit: 5,
        page: 1,
      },
      agata,
    );

    if (!approverHcEmployee.items.length) {
      throw new BadRequestException('Approver not found by positionCode');
    }

    const approvers = await this.getApproversData(submissionPhk, agata);
    await this.reassignedApprovers(submissionPhk, approvers);

    const hcEmployee = await this.getHcEmployeeData(agata.userId, agata);

    await this.historySubmissionPhkService.createSubmissionHistory({
      submissionPhkId: submissionPhk.id,
      createdBy: {
        shortNik: hcEmployee.short_nik,
        name: hcEmployee.name,
      },
      status: HistoryApprovalSubmissionPhkEnum.DIKIRIM,
    });

    this.eventEmitter.emit(
      eventNames.submissionPhkSend,
      new SubmissionPhkSendApprovalEvent(submissionPhk, approverHcEmployee[0]),
    );
  }

  @Transactional()
  async sendSuratPhkFile(
    id: string,
    suratPhkFile: Express.Multer.File,
    dto: SendSuratPhkDto,
    agata: AgataHeaders,
  ) {
    const submissionPhk = await this.SubmissionPhkRepository.findOneBy({ id });

    if (!submissionPhk) {
      throw new NotFoundException(`Submission PHK not found`);
    }

    const employee = await this.employee.findByNik(
      submissionPhk.short_nik,
      agata,
    );

    const suratPhkFileUrl = await this.minioService.uploadFile(suratPhkFile);

    await this.SubmissionPhkRepository.update(id, {
      submissionStatus: SubmissionPhkStatus.SURAT_PHK_TELAH_DIKIRIM,
      letterNumber: dto.letterNumber,
      skPhkFile: suratPhkFileUrl,
    });

    this.eventEmitter.emit(
      eventNames.submissionPhkAbsenSend,
      new SubmissionPhkSendEvent(employee, submissionPhk, {
        buffer: suratPhkFile.buffer,
        mimetype: suratPhkFile.mimetype,
        originalname: suratPhkFile.originalname,
      } as Express.Multer.File),
    );
  }

  @Transactional()
  async updateRejectedSubmission(
    submissionPhkId: string,
    updateData: any,
    agata: AgataHeaders,
    files?: {
      skPhkFiles?: Express.Multer.File[];
      suratPhkFiles?: Express.Multer.File[];
    },
  ) {
    const submissionPhk = await this.SubmissionPhkRepository.findOne({
      where: { id: submissionPhkId },
    });
    if (!submissionPhk) {
      throw new NotFoundException('Submission PHK not found');
    }

    // Check if submission is in rejected state
    if (
      submissionPhk.submissionStatus !== SubmissionPhkStatus.SURAT_PHK_DITOLAK
    ) {
      throw new BadRequestException('Submission is not in rejected state');
    }

    const employee = await this.getHcEmployeeData(
      submissionPhk.short_nik,
      agata,
    );

    if (!employee) {
      throw new NotFoundException(
        `Employee with short_nik ${submissionPhk.short_nik} not found in HC`,
      );
    }

    const employeeLeader = await this.getHcEmployeeData(
      employee.leader_code,
      agata,
    );

    if (!employeeLeader) {
      throw new NotFoundException(
        `Employee leader with short_nik ${employee.leader_code} not found in HC`,
      );
    }

    const employeeCorporateBandCode =
      await this.settingService.findCorporateBandCodeByGrade(
        employee.grade_code,
      );
    if (!employeeCorporateBandCode) {
      throw new NotFoundException(
        `Employee corporate band code with grade ${employee.grade_code} not found`,
      );
    }

    updateData.submissionPhk.corporate_band_code =
      employeeCorporateBandCode.key;
    updateData.submissionPhk.job_grade_code = employee.grade_code;
    updateData.submissionPhk.leader_nik = employeeLeader.short_nik;
    updateData.submissionPhk.indirect_leader_nik = employeeLeader.leader_code;

    let skPhkFile = submissionPhk.skPhkFile;
    // Handle file uploads if provided
    if (files?.skPhkFiles?.length) {
      skPhkFile = await this.minioService.uploadFile(files.skPhkFiles[0]);
    }

    // Update the submission
    await this.SubmissionPhkRepository.update(submissionPhkId, {
      ...updateData.submissionPhk,
      skPhkFile,
      submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_1_SURAT_PHK,
      updated_at: new Date(),
    });

    // Reset approval flow - remove all existing approvals
    await this.approvalSubmissionPhkService.deleteBySubmissionPhkId(
      submissionPhkId,
    );

    const hcEmployeeDetail = await this.getHcEmployeeData(
      submissionPhk.short_nik,
      agata,
    );

    await this.employee.create(
      HcEmployeeDetailDto.mapToCreateEmployeeDto(hcEmployeeDetail),
    );

    // Update related entities based on PHK type
    await this.updateRelatedEntitiesByType(submissionPhk, updateData, files);

    // Update tembusan if provided
    if (updateData.tembusan?.length) {
      await this.tembusan.deleteBySubmissionPhkId(submissionPhkId);
      const validTembusan =
        updateData.tembusan?.filter((item) => item != null) ?? [];
      if (validTembusan.length > 0) {
        await this.tembusan.createBulk(
          updateData.tembusan.map((item) => ({
            ...item,
            submissionPhk,
            submissionPhkId: submissionPhk.id,
          })),
        );
      }
    }

    // Create new approval flow
    const approvers = await this.getApproversData(submissionPhk, agata);

    approvers.forEach((item, i) => {
      this.approvalSubmissionPhkService.create({
        positionCode: item.position_code,
        shortNik: item.short_nik,
        submissionPhkId: submissionPhk.id,
        sequenceNumber: i + 1,
      });
    });

    this.eventEmitter.emit(
      eventNames.submissionPhkApproval,
      new SubmissionPhkSendApprovalEvent(submissionPhk, approvers[0]),
    );

    const hcEmployee = await this.getHcEmployeeData(agata.userId, agata);

    // Save history for resubmission
    await this.historySubmissionPhkService.createSubmissionHistory({
      submissionPhkId,
      createdBy: {
        shortNik: hcEmployee.short_nik,
        name: hcEmployee.name,
      },
      status: HistoryApprovalSubmissionPhkEnum.DIKIRIM,
    });

    return await this.findOne(submissionPhkId);
  }

  // Specific update methods for each PHK type
  @Transactional()
  async updateSubmissionPhkDie(
    submissionPhkId: string,
    dto: CreateSubmissionPhkSubmissionPhkDieDto,
    agata: AgataHeaders,
    files: {
      dokumenAktaKematianFiles?: Express.Multer.File[];
      skPhkFiles?: Express.Multer.File[];
    },
  ) {
    return this.updateRejectedSubmission(submissionPhkId, dto, agata, files);
  }

  @Transactional()
  async updateSubmissionPhkCourt(
    submissionPhkId: string,
    dto: CreateSubmissionPhkSubmissionPhkCourtDto,
    agata: AgataHeaders,
    files: {
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    return this.updateRejectedSubmission(submissionPhkId, dto, agata, files);
  }

  @Transactional()
  async updateSubmissionPhkDetained(
    submissionPhkId: string,
    dto: CreateSubmissionPhkSubmissionPhkDetainedDto,
    agata: AgataHeaders,
    files: {
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    return this.updateRejectedSubmission(submissionPhkId, dto, agata, files);
  }

  @Transactional()
  async updateSubmissionPhkViolation(
    submissionPhkId: string,
    dto: CreateSubmissionPhkSubmissionPhkViolationDto,
    agata: AgataHeaders,
    files: {
      skPhkFiles?: Express.Multer.File[];
    },
  ) {
    return this.updateRejectedSubmission(submissionPhkId, dto, agata, files);
  }

  async findAll(
    short_nik?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<any> {
    const filter: any = {};

    if (short_nik) {
      filter.short_nik = short_nik;
    }

    const [data, total] = await this.SubmissionPhkRepository.findAndCount({
      where: filter,
      order: { short_nik: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const data = await this.SubmissionPhkRepository.findOneBy({ id });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async findDetail(id: string, agata: AgataHeaders) {
    const queryResult = await this.SubmissionPhkRepository.createQueryBuilder(
      'submissionPhk',
    )
      .leftJoinAndSelect(
        'submissionPhk.approvalSubmissionPhk',
        'approvalSubmissionPhk',
      )
      .leftJoinAndSelect('submissionPhk.distributions', 'distributions')
      .leftJoinAndMapOne(
        'submissionPhk.employee',
        Employee,
        'employee',
        'employee.short_nik = submissionPhk.short_nik',
      )
      .leftJoinAndMapMany(
        'submissionPhk.employeeChilds',
        EmployeeChild,
        'employeeChilds',
        'employeeChilds.short_nik = submissionPhk.short_nik',
      )
      .leftJoinAndMapOne(
        'submissionPhk.employeeCouple',
        EmployeeCouple,
        'employeeCouple',
        'employeeCouple.short_nik = submissionPhk.short_nik',
      )
      .leftJoinAndSelect('submissionPhk.submissionPhkDie', 'submissionPhkDie')
      .leftJoinAndSelect(
        'submissionPhk.submissionPhkCourt',
        'submissionPhkCourt',
      )
      .leftJoinAndSelect(
        'submissionPhk.submissionPhkViolation',
        'submissionPhkViolation',
      )
      .leftJoinAndSelect(
        'submissionPhk.submissionPhkDetained',
        'submissionPhkDetained',
      )
      .leftJoinAndSelect(
        'submissionPhk.submissionPhkAbsen',
        'submissionPhkAbsen',
      )
      .leftJoinAndSelect(
        'submissionPhk.submissionPhkResignation',
        'submissionPhkResignation',
      )
      .leftJoinAndSelect('submissionPhk.submissionPhkSick', 'submissionPhkSick')
      .leftJoinAndSelect(
        'submissionPhk.submissionPhkRetire',
        'submissionPhkRetire',
      )
      .leftJoinAndMapOne(
        'submissionPhk.ethicsLhpp',
        EthicsLhpp,
        'ethicsLhpp',
        `EXISTS (
          SELECT 1 
          FROM employee_lhpp el_junction 
          INNER JOIN employee emp ON emp.id = el_junction.employee_id 
          WHERE el_junction.lhpp_id = ethicsLhpp.id 
          AND emp.short_nik = submissionPhk.short_nik 
          AND ethicsLhpp.status = :status
        )`,
        { status: StatusApproval.APPROVED },
      )
      .where('submissionPhk.id = :id', { id })
      .getOne();

    if (!queryResult) {
      throw new NotFoundException(`data Not Found`);
    }

    const employee = await this.hcEmployeeService.getEmployeeByNik(
      queryResult.short_nik,
      agata,
    );

    queryResult.employee = employee || null;

    // get approvalSubmissionPhk employee name from hcEmployeeService by short_nik
    if (queryResult?.approvalSubmissionPhk?.length) {
      const approvalWithNames = await Promise.all(
        queryResult.approvalSubmissionPhk.map(async (approval) => {
          try {
            const employee = await this.getHcEmployeeData(
              approval.shortNik,
              agata,
            );

            const configApproval =
              await this.configApprovalLetterPhkService.find({
                positionCode: approval.positionCode,
                submissionPhkTypeCode:
                  queryResult.submission_phk_type_code as PhkTypeCodeEnum,
                corporateBandCode: queryResult.corporate_band_code,
                sequenceApprovalNumber: approval.sequenceNumber,
              });

            let approvalStatus;
            if (approval.isApproved === null) {
              approvalStatus =
                HistoryApprovalSubmissionPhkEnum.MENUNUGGU_APPROVAL;
            } else if (approval.isApproved) {
              approvalStatus = HistoryApprovalSubmissionPhkEnum.DISETUJUI;
            } else {
              approvalStatus = HistoryApprovalSubmissionPhkEnum.DITOLAK;
            }
            return {
              ...approval,
              name: employee?.name || null,
              role: configApproval[0].positionName || null,
              status: approvalStatus,
            };
          } catch (error) {
            console.error(
              `Failed to get employee name for ${approval.shortNik}:`,
              error,
            );
            return {
              ...approval,
              name: null,
            };
          }
        }),
      );

      queryResult.approvalSubmissionPhk = approvalWithNames;
      queryResult.approvalSubmissionPhk.sort(
        (a, b) => a.sequenceNumber - b.sequenceNumber, // Sort by sequenceNumber
      );
    }

    return queryResult;
  }

  async findExitTracking(
    query: FindSubmissionPhkExitTrackingDto,
    agata: AgataHeaders,
    currentUser: ICurrentUser,
  ) {
    const filter = this.buildFilter(query);
    const currentEmployee = await this.employee.findByNik(agata.userId, agata);

    const queryBuilder = this.buildQueryBuilder(
      currentUser,
      currentEmployee,
      filter,
    );
    if (!queryBuilder) {
      return this.getEmptyResult();
    }

    const qb = this.applyPaginationAndSorting(queryBuilder, query);

    try {
      const [data, total] = await qb.getManyAndCount();
      const dataWithCanApprove = await this.addCanApproveToItems(
        data,
        currentEmployee,
      );

      return {
        items: dataWithCanApprove,
        meta: {
          totalItems: total,
          itemCount: dataWithCanApprove.length,
          itemsPerPage: query.limit || 10,
          totalPages: Math.ceil(total / (query.limit || 10)),
          currentPage: query.page || 1,
        },
      };
    } catch (error) {
      console.error('Error while fetching exit tracking:', error);
      throw new BadRequestException('Failed to fetch exit tracking data');
    }
  }

  private buildFilter(query: FindSubmissionPhkExitTrackingDto) {
    const filter: any = {};
    const submissionStatus = [
      SubmissionPhkStatus.SK_PHK_BELUM_DIBUAT,
      SubmissionPhkStatus.SURAT_PHK_BELUM_DIKIRIM,
      SubmissionPhkStatus.SURAT_PHK_DITOLAK,
      SubmissionPhkStatus.SURAT_PHK_TELAH_DIKIRIM,
      SubmissionPhkStatus.TUGAS_OFFBOARDING,
      SubmissionPhkStatus.MENUNGGU_APPROVAL_1_SURAT_PHK,
      SubmissionPhkStatus.MENUNGGU_APPROVAL_2_SURAT_PHK,
      SubmissionPhkStatus.MENUNGGU_APPROVAL_3_SURAT_PHK,
    ];

    if (query.short_nik) filter.short_nik = ILike(query.short_nik);
    if (query.submission_phk_category_code)
      filter.submission_phk_category_code = query.submission_phk_category_code;
    if (query.submission_phk_type_code)
      filter.submission_phk_type_code = query.submission_phk_type_code;
    if (query.applicant) filter.applicant = query.applicant;
    if (query.submission_date) filter.created_at = query.submission_date;

    if (!query.submission_phk_status) {
      filter.submissionStatus = In(submissionStatus);
    } else if (
      submissionStatus.includes(
        query.submission_phk_status as SubmissionPhkStatus,
      )
    ) {
      filter.submissionStatus = query.submission_phk_status;
    } else {
      filter.submissionStatus = In(submissionStatus);
    }

    return filter;
  }

  private buildQueryBuilder(
    currentUser: ICurrentUser,
    currentEmployee: HcEmployeeDetailDto,
    filter: any,
  ) {
    const approverRoles = [
      UserRole.KDIVA,
      UserRole.KADPA,
      UserRole.KADPHA,
      UserRole.KADPTA,
      UserRole.KDIVSHCA,
      UserRole.KDIVHA,
      UserRole.DHCA,
      UserRole.APRV1,
    ];

    if (approverRoles.includes(currentUser.role)) {
      return this.SubmissionPhkRepository.createQueryBuilder('submissionPhk')
        .leftJoin('submissionPhk.approvalSubmissionPhk', 'approval')
        .where('approval.shortNik = :shortNik', {
          shortNik: currentUser.short_nik,
        })
        .andWhere('approval.isApproved IS NULL')
        .andWhere(filter);
    } else {
      return this.SubmissionPhkRepository.createQueryBuilder(
        'submissionPhk',
      ).andWhere(filter);
    }
  }

  private applyPaginationAndSorting(
    queryBuilder: any,
    query: FindSubmissionPhkExitTrackingDto,
  ) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    return queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('submissionPhk.updated_at', 'DESC');
  }

  private async addCanApproveToItems(data: any[], currentEmployee: any) {
    return Promise.all(
      data.map(async (item) => {
        const canApprove = await this.checkCanApprove(item, currentEmployee);
        return { ...item, canApprove };
      }),
    );
  }

  private async checkCanApprove(
    item: any,
    currentEmployee: any,
  ): Promise<boolean> {
    const submissionApprovals =
      await this.approvalSubmissionPhkService.findBySubmissionPhkId(item.id);

    if (!submissionApprovals?.length) return false;

    const currentEmployeeApproval = submissionApprovals.find(
      (approval) =>
        approval.shortNik === currentEmployee.short_nik &&
        approval.isApproved === null,
    );

    if (!currentEmployeeApproval) return false;

    const pendingApprovals = submissionApprovals.filter(
      (approval) =>
        approval.isApproved === null && approval.sequenceNumber !== null,
    );

    const nextSequenceNumber = Math.min(
      ...pendingApprovals.map((approval) => approval.sequenceNumber),
    );

    return nextSequenceNumber === Infinity
      ? null
      : currentEmployeeApproval.sequenceNumber === nextSequenceNumber;
  }

  private getEmptyResult() {
    return {
      items: [],
      meta: {
        totalItems: 0,
        itemCount: 0,
        itemsPerPage: 0,
        totalPages: 0,
        currentPage: 0,
      },
    };
  }

  async findSubmissionPhkApproval(
    query: FindApprovalSubmissionPhk,
    agata: AgataHeaders,
  ) {
    const filter = this.buildSubmissionPhkApprovalFilter(query);
    const finalFilter = this.buildFinalApprovalFilter(filter, agata);

    try {
      return await paginate(
        this.SubmissionPhkRepository,
        { page: query.page, limit: query.limit },
        {
          where: finalFilter,
          order: { short_nik: 'asc' },
        },
      );
    } catch (error) {
      console.error('Error while fetching exit tracking:', error);
      throw new BadRequestException('Failed to fetch exit tracking data');
    }
  }

  private buildSubmissionPhkApprovalFilter(query: FindApprovalSubmissionPhk) {
    const filter: any = {};
    const submissionStatus = [SubmissionPhkStatus.MENUNGGU_APPROVAL_ATASAN];

    if (query.short_nik) filter.short_nik = ILike(query.short_nik);
    if (query.tanggalMulaiPhk) filter.start_date = query.tanggalMulaiPhk;
    if (query.submission_phk_type_code)
      filter.submission_phk_type_code = query.submission_phk_type_code;
    if (query.tanggalPengajuan) filter.created_at = query.tanggalPengajuan;
    if (query.applicant) filter.applicant = query.applicant;

    filter.submissionStatus = this.determineSubmissionStatus(
      query.submission_phk_status,
      submissionStatus,
    );

    return filter;
  }

  private determineSubmissionStatus(
    queryStatus: any,
    submissionStatus: SubmissionPhkStatus[],
  ) {
    if (!queryStatus) return In(submissionStatus);

    return submissionStatus.includes(queryStatus as SubmissionPhkStatus)
      ? queryStatus
      : In(submissionStatus);
  }

  private buildFinalApprovalFilter(
    filter: any,
    agata: AgataHeaders,
  ): FindOptionsWhere<SubmissionPhk>[] {
    const baseFilter = {
      ...filter,
      leader_nik: agata?.userId,
    };

    const mangkirFilter = {
      ...filter,
      indirect_leader_nik: agata?.userId,
      submission_phk_type_code: PhkTypeCodeEnum.PHK_MANGKIR,
      submissionPhkAbsen: {
        callStatus:
          SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_WAITING_APPROVAL,
      },
    };

    return [baseFilter, mangkirFilter];
  }

  @Transactional()
  async submissionPhkApproval(
    id: string,
    isApproved: boolean,
    comment: string,
    agata: AgataHeaders,
  ) {
    const submissionPhk = await this.SubmissionPhkRepository.findOne({
      where: {
        id,
      },
      relations: {
        approvalSubmissionPhk: true,
      },
    });

    if (!submissionPhk) {
      throw new NotFoundException('Submission PHK not found');
    }

    if (
      submissionPhk.submissionStatus !==
      SubmissionPhkStatus.MENUNGGU_APPROVAL_ATASAN
    ) {
      throw new BadRequestException(
        'Status Submission PHK not MENUNGGU_APPROVAL_ATASAN',
      );
    }

    this.validateApprovalSubmissionPhkApprover(submissionPhk, agata.userId);
    await this.approvalSubmissionPhkService.update(
      submissionPhk.approvalSubmissionPhk[0].id,
      {
        isApproved,
        comment,
      },
    );

    if (!isApproved) {
      await this.SubmissionPhkRepository.update(id, {
        submissionStatus: SubmissionPhkStatus.SUBMISSION_PHK_DITOLAK,
      });

      if (
        submissionPhk.submission_phk_type_code === PhkTypeCodeEnum.PHK_MANGKIR
      ) {
        await this.submissionPhkAbsenService.updateBySubmissionPhkId(id, {
          callStatus: SubmissionPhkAbsenStatusEnum.REJECTED,
        });
      }

      return;
    }

    isApproved &&
      [
        PhkTypeCodeEnum.PHK_PENSIUN,
        PhkTypeCodeEnum.PHK_SAKIT,
        PhkTypeCodeEnum.PHK_UNDUR_DIRI,
      ].includes(submissionPhk.submission_phk_type_code as PhkTypeCodeEnum) &&
      (await this.SubmissionPhkRepository.update(id, {
        submissionStatus: SubmissionPhkStatus.TUGAS_OFFBOARDING,
      }));
    if (
      submissionPhk.submission_phk_type_code === PhkTypeCodeEnum.PHK_MANGKIR
    ) {
      await this.SubmissionPhkRepository.update(id, {
        submissionStatus: SubmissionPhkStatus.SK_PHK_BELUM_DIBUAT,
      });
      this.eventEmitter.emit(
        eventNames.submissionPhkAbsenApproval,
        new SubmissionPhkAbsenApprovalEvent(submissionPhk, isApproved, agata),
      );
    }
  }

  @Transactional()
  async submissionPhkApprovalSuratPhk(
    id: string,
    isApproved: boolean,
    comment: string,
    agata: AgataHeaders,
    passphrase?: string,
  ) {
    const submissionPhk = await this.SubmissionPhkRepository.findOne({
      where: {
        id,
      },
      relations: {
        approvalSubmissionPhk: true,
      },
    });

    if (!submissionPhk) {
      throw new NotFoundException('Submission PHK not found');
    }

    // Check if the current status is valid for approval
    const validStatuses = [
      SubmissionPhkStatus.MENUNGGU_APPROVAL_1_SURAT_PHK,
      SubmissionPhkStatus.MENUNGGU_APPROVAL_2_SURAT_PHK,
      SubmissionPhkStatus.MENUNGGU_APPROVAL_3_SURAT_PHK,
    ];

    if (!validStatuses.includes(submissionPhk.submissionStatus)) {
      throw new BadRequestException(
        `Invalid status for approval: ${submissionPhk.submissionStatus}`,
      );
    }

    const approvals =
      await this.approvalSubmissionPhkService.findBySubmissionPhkId(
        submissionPhk.id,
      );

    const { approval, currentApprovalLevel } =
      await this.validateApprovalSubmissionPhkSuratPhkApprover(
        approvals,
        agata.userId,
        submissionPhk,
        agata,
      );

    // Update the current approval
    await this.approvalSubmissionPhkService.update(approval.id, {
      isApproved,
      comment,
    });

    const hcEmployee = await this.getHcEmployeeData(agata.userId, agata);

    if (!isApproved) {
      // If rejected, notify admins and set status to rejected
      await this.notifyAllAdminRejected(submissionPhk, agata);
      await this.SubmissionPhkRepository.update(submissionPhk.id, {
        submissionStatus: SubmissionPhkStatus.SURAT_PHK_DITOLAK,
      });
      await this.historySubmissionPhkService.createApprovalHistory({
        submissionPhkId: submissionPhk.id,
        createdBy: {
          shortNik: hcEmployee.short_nik,
          name: hcEmployee.name,
        },
        status: HistoryApprovalSubmissionPhkEnum.DITOLAK,
        comment: comment || StatusApproval.REJECTED,
      });
      return;
    }

    // If approved, determine next status based on current approval level
    let nextStatus: SubmissionPhkStatus;

    await this.historySubmissionPhkService.createApprovalHistory({
      submissionPhkId: submissionPhk.id,
      createdBy: {
        shortNik: hcEmployee.short_nik,
        name: hcEmployee.name,
      },
      status: HistoryApprovalSubmissionPhkEnum.DISETUJUI,
      comment: comment,
    });

    if (currentApprovalLevel === 1) {
      nextStatus = SubmissionPhkStatus.MENUNGGU_APPROVAL_2_SURAT_PHK;
    } else if (currentApprovalLevel === 2) {
      nextStatus = SubmissionPhkStatus.MENUNGGU_APPROVAL_3_SURAT_PHK;
    } else if (currentApprovalLevel === 3) {
      await this.notifyAllAdminApproved(submissionPhk, agata);
      await this.SubmissionPhkRepository.update(submissionPhk.id, {
        submissionStatus: SubmissionPhkStatus.SURAT_PHK_BELUM_DIKIRIM,
      });
      return;
    }

    // Update submission status
    await this.SubmissionPhkRepository.update(submissionPhk.id, {
      submissionStatus: nextStatus,
    });

    const nextApproval = approvals.find(
      (approval) => approval.sequenceNumber === currentApprovalLevel + 1,
    );

    // If there's a next approver, notify them
    if (nextApproval) {
      await this.notifyApprover(submissionPhk, nextApproval, agata);
    }
  }

  private validateApprovalSubmissionPhkApprover(
    submissionPhk: SubmissionPhk,
    nik: string,
  ) {
    switch (submissionPhk.submission_phk_type_code) {
      case PhkTypeCodeEnum.PHK_MANGKIR:
        if (submissionPhk.indirect_leader_nik !== nik) {
          throw new BadRequestException(
            'You are not authorized to approve this submission PHK',
          );
        }
        break;
      case PhkTypeCodeEnum.PHK_UNDUR_DIRI:
        if (submissionPhk.leader_nik !== nik) {
          throw new BadRequestException(
            'You are not authorized to approve this submission PHK',
          );
        }
        break;
    }
  }

  private async validateApprovalSubmissionPhkSuratPhkApprover(
    approvals: ApprovalSubmissionPhk[],
    nik: string,
    submissionPhk: SubmissionPhk,
    agata: AgataHeaders,
  ) {
    const approval = approvals.find(
      (item) => item.shortNik === nik && item.isApproved === null,
    );
    if (!approval) {
      throw new BadRequestException(
        'You are not authorized to approve this submission PHK or you have already approved it',
      );
    }

    const currentApprovalLevel = approval.sequenceNumber;

    // check if current approval is the correct approval sequence
    const approvalSubmissionPhk = await this.approvalSubmissionPhkService
      .findBySubmissionPhkId(submissionPhk.id)
      .then((item) => {
        return item.filter((item) => item.isApproved === null);
      });

    //get the least sequence number and check if the current approval is the correct approval sequence
    const leastSequenceNumber = Math.min(
      ...approvalSubmissionPhk.map((item) => item.sequenceNumber),
      approval.sequenceNumber,
    );

    if (leastSequenceNumber !== approval.sequenceNumber) {
      throw new BadRequestException(
        'You are not authorized to approve this submission PHK yet or you have already approved it',
      );
    }
    return { approval, currentApprovalLevel };
  }

  private async isAllApproversApprove(submissionPhk: SubmissionPhk) {
    const approvals =
      await this.approvalSubmissionPhkService.findBySubmissionPhkId(
        submissionPhk.id,
      );
    const approval = approvals.find(
      (item) => item.isApproved === false || item.isApproved === null,
    );
    if (approval) {
      return false;
    }

    return true;
  }

  private async signDocumentAfterAllApprove(
    submissionPhk: SubmissionPhk,
    passphrase: string,
    agata: AgataHeaders,
  ) {
    const suratPhkFile = await this.minioService.getFile(
      submissionPhk.skPhkFile,
    );

    const ktp_nik_user = await this.hcEmployeeService.getEmployeeKtpNik(
      agata.userId,
      agata,
    );

    const signedBsre = await this.bsreService.signDocument({
      file: suratPhkFile as Express.Multer.File,
      nik: ktp_nik_user,
      passphrase,
      image: false,
      tampilan: BsreTampilanEnum.INVISIBLE,
      halaman: BsreHalamanEnum.PERTAMA,
    });

    await this.minioService.uploadFile({
      buffer: Buffer.from(signedBsre, 'binary'),
      originalname: `surat_phk_${submissionPhk.id}.pdf`,
      mimetype: 'application/pdf',
    } as Express.Multer.File);

    await this.SubmissionPhkRepository.update(submissionPhk.id, {
      skPhkFile: 'newSuratPhk',
      submissionStatus: SubmissionPhkStatus.SURAT_PHK_BELUM_DIKIRIM,
    });
  }

  private async notifyAllAdminApproved(
    submissionPhk: SubmissionPhk,
    agata: AgataHeaders,
  ) {
    const allAdminPusat = await this.hcEmployeeService.getAllAdminPusat(agata);

    this.eventEmitter.emit(
      eventNames.submissionPhkAllApprove,
      new SubmissionPhkAllAdminEvent(submissionPhk, allAdminPusat),
    );
  }

  private async notifyAllAdminRejected(
    submissionPhk: SubmissionPhk,
    agata: AgataHeaders,
  ) {
    const allAdminPusat = await this.hcEmployeeService.getAllAdminPusat(agata);

    this.eventEmitter.emit(
      eventNames.submissionPhkReject,
      new SubmissionPhkAllAdminEvent(submissionPhk, allAdminPusat),
    );
  }

  private async notifyApprover(
    submissionPhk: SubmissionPhk,
    nextApproval: ApprovalSubmissionPhk,
    agata: AgataHeaders,
  ) {
    const nextApprover = await this.getHcEmployeeData(
      nextApproval.shortNik,
      agata,
    );

    this.eventEmitter.emit(
      eventNames.submissionPhkApproval,
      new SubmissionPhkSendApprovalEvent(submissionPhk, nextApprover),
    );
  }

  // Helper method to update related entities based on PHK type
  private async updateRelatedEntitiesByType(
    submissionPhk: SubmissionPhk,
    updateData: any,
    files: {
      dokumenAktaKematianFiles?: Express.Multer.File[];
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    const handler = this.getHandlerByType(
      submissionPhk.submission_phk_type_code,
    );
    if (handler) {
      await handler(submissionPhk, updateData, files);
    }
  }

  private getHandlerByType(typeCode: string) {
    const handlers = {
      [PhkTypeCodeEnum.PHK_MENINGGAL]: this.handlePhkMeninggal.bind(this),
      [PhkTypeCodeEnum.PHK_PENGADILAN_PIDANA]:
        this.handlePhkPengadilanPidana.bind(this),
      [PhkTypeCodeEnum.PHK_DITAHAN_PENJARA]:
        this.handlePhkDitahanPenjara.bind(this),
      [PhkTypeCodeEnum.PHK_SAKIT]: this.handlePhkSakit.bind(this),
      [PhkTypeCodeEnum.PHK_PENSIUN]: this.handlePhkPensiun.bind(this),
      [PhkTypeCodeEnum.PHK_MANGKIR]: this.handlePhkMangkir.bind(this),
    };

    return handlers[typeCode];
  }

  private async handlePhkMeninggal(
    submissionPhk: SubmissionPhk,
    updateData: any,
    files: {
      dokumenAktaKematianFiles?: Express.Multer.File[];
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    if (!updateData.submissionPhkDie) return;

    const dokumenAktaKematian = await this.uploadFileIfExists(
      files?.dokumenAktaKematianFiles?.[0],
    );

    await this.submissionPhkDieService.updateBySubmissionPhkId(
      submissionPhk.id,
      {
        ...updateData.submissionPhkDie,
        deathCertificateDocument:
          dokumenAktaKematian ||
          updateData.submissionPhkDie.deathCertificateDocument,
      },
    );

    await this.updateEmployeeRelatedData(submissionPhk.short_nik, updateData);
  }

  private async handlePhkPengadilanPidana(
    submissionPhk: SubmissionPhk,
    updateData: any,
  ) {
    if (!updateData.submissionPhkCourt) return;

    await this.submissionPhkCourtService.updateBySubmissionPhkId(
      submissionPhk.id,
      updateData.submissionPhkCourt,
    );
  }

  private async handlePhkDitahanPenjara(
    submissionPhk: SubmissionPhk,
    updateData: any,
    files: {
      dokumenAktaKematianFiles?: Express.Multer.File[];
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    if (!updateData.submissionPhkDetained) return;

    const indictmentLetter = await this.uploadFileIfExists(
      files?.indictmentLetterFiles?.[0],
    );

    await this.submissionPhkDetainedService.updateBySubmissionPhkId(
      submissionPhk.id,
      {
        ...updateData.submissionPhkDetained,
        indictmentLetter:
          indictmentLetter || updateData.submissionPhkDetained.indictmentLetter,
      },
    );
  }

  private async handlePhkSakit(submissionPhk: SubmissionPhk, updateData: any) {
    if (!updateData.submissionPhkSick) return;

    await this.submissionPhkSickService.updateBySubmissionPhkId(
      submissionPhk.id,
      updateData.submissionPhkSick,
    );
  }

  private async handlePhkPensiun(
    submissionPhk: SubmissionPhk,
    updateData: any,
  ) {
    if (!updateData.submissionPhkRetire) return;

    await this.submissionPhkRetireService.updateBySubmissionPhkId(
      submissionPhk.id,
      updateData.submissionPhkRetire,
    );
  }

  private async handlePhkMangkir(
    submissionPhk: SubmissionPhk,
    updateData: any,
  ) {
    if (!updateData.submissionPhkAbsen) return;

    await this.submissionPhkAbsenService.updateBySubmissionPhkId(
      submissionPhk.id,
      updateData.submissionPhkAbsen,
    );
  }

  private async uploadFileIfExists(
    file?: Express.Multer.File,
  ): Promise<string | null> {
    return file ? await this.minioService.uploadFile(file) : null;
  }

  private async updateEmployeeRelatedData(
    shortNik: string,
    updateData: any,
  ): Promise<void> {
    const updatePromises = [];

    if (updateData.employeeChilds) {
      updatePromises.push(
        this.employeeChildService.updateBulkByShortNik(
          shortNik,
          updateData.employeeChilds,
        ),
      );
    }

    if (updateData.employeeCouple) {
      updatePromises.push(
        this.employeeCoupleService.updateByShortNik(
          shortNik,
          updateData.employeeCouple,
        ),
      );
    }

    await Promise.all(updatePromises);
  }

  // Helper method to create new approval flow (reusing existing logic)
  private async createNewApprovalFlow(
    submissionPhk: SubmissionPhk,
    agata: AgataHeaders,
  ) {
    await this.getApproversData(submissionPhk, agata);
  }

  private async getHcEmployeeData(
    shortNik: string,
    agata: AgataHeaders,
  ): Promise<HcEmployeeDetailDto> {
    return await this.hcEmployeeService.getEmployeeByNik(shortNik, agata);
  }

  private async getApproversData(
    submissionPhk: SubmissionPhk,
    agata: AgataHeaders,
  ) {
    const approvers = await this.configApprovalLetterPhkService
      .find({
        corporateBandCode: submissionPhk.corporate_band_code,
        submissionPhkTypeCode:
          submissionPhk.submission_phk_type_code as PhkTypeCodeEnum,
      })
      .then((item) => {
        return item.sort(
          (a, b) => a.sequenceApprovalNumber - b.sequenceApprovalNumber,
        );
      });

    if (!approvers.length) {
      throw new BadRequestException('Approver not found');
    }

    const approverHcEmployee = await this.hcEmployeeService.getListAllEmployee(
      {
        position_code: approvers.map((approver) => approver.positionCode),
        limit: 5,
        page: 1,
      },
      agata,
    );

    if (!approverHcEmployee.items.length) {
      throw new BadRequestException('Approver not found by positionCode');
    }

    // sort approverHcEmployee same as approvers order by positionCode
    approverHcEmployee.items.sort((a, b) => {
      const aApprover = approvers.find(
        (approver) => approver.positionCode === a.position_code,
      );
      const bApprover = approvers.find(
        (approver) => approver.positionCode === b.position_code,
      );
      return (
        aApprover.sequenceApprovalNumber - bApprover.sequenceApprovalNumber
      );
    });

    return approverHcEmployee.items;
  }

  async getMappingDraftSetting(submissionPhkId: string, agata: any) {
    const submissionPhk = await this.SubmissionPhkRepository.findOne({
      where: { id: submissionPhkId },
      relations: { distributions: true },
    });

    const employeeData = await this.getHcEmployeeData(
      submissionPhk.short_nik,
      agata,
    );

    const data = {
      document_number: '/KEP/2024',
      submissionPhk: submissionPhk,
      employeeData: employeeData,
      distribution: submissionPhk.distributions,
    };

    this.draftSettingService.generateTemplate(data, 'PHK_UNDUR_DIRI');
  }
  async submitOffboarding(
    nik: string,
    submission_id: string,
    agata: AgataHeaders,
  ) {
    const submissionPhk = await this.SubmissionPhkRepository.findOneBy({
      id: submission_id,
      short_nik: nik,
    });

    if (!submissionPhk) {
      throw new BadRequestException('Submission PHK not found');
    }

    if (
      submissionPhk.submissionStatus !== SubmissionPhkStatus.TUGAS_OFFBOARDING
    ) {
      throw new BadRequestException(
        'Submission PHK status is not TUGAS_OFFBOARDING',
      );
    }

    const offboarding = await this.offboardingDetailService.find(nik, agata);

    if (!offboarding) {
      throw new BadRequestException('Offboarding detail not found');
    }

    if (offboarding.offboarding_task_status) {
      submissionPhk.submissionStatus = SubmissionPhkStatus.SK_PHK_BELUM_DIBUAT;
    }

    const result = await this.SubmissionPhkRepository.update(submissionPhk.id, {
      ...submissionPhk,
    });

    if (!result)
      throw new BadRequestException('Failed to update submission PHK');

    return 'Offboarding submitted successfully';
  }

  async populateDataWithTemplate(submissionPhkId: string, agata: AgataHeaders) {
    let template;
    const submissionPhk = await this.SubmissionPhkRepository.findOne({
      where: { id: submissionPhkId },
      relations: [
        'submissionPhkAbsen',
        'submissionPhkResignation',
        'submissionPhkDetained',
        'submissionPhkViolation',
        'submissionPhkDie',
        'submissionPhkCourt',
        'submissionPhkSick',
        'submissionPhkRetire',
        'distributions',
        'approvalSubmissionPhk',
      ],
    });

    if (!submissionPhk) {
      throw new BadRequestException('Submission PHK not found');
    }

    const employeeData = await this.getHcEmployeeData(
      submissionPhk.short_nik,
      agata,
    );

    const approvers = await this.getApproversData(submissionPhk, agata);

    switch (submissionPhk.submission_phk_type_code) {
      case PhkTypeCodeEnum.PHK_MANGKIR:
        template = this.draftSettingService.generateTemplate(
          {
            submissionPhk,
            employeeData,
            distribution: submissionPhk.distributions,
            signatory: approvers[2],
          },
          PhkTypeCodeEnum.PHK_MANGKIR,
        );
        break;
      case PhkTypeCodeEnum.PHK_UNDUR_DIRI:
        template = this.draftSettingService.generateTemplate(
          {
            submissionPhk,
            employeeData,
            distribution: submissionPhk.distributions,
            signatory: approvers[2],
          },
          PhkTypeCodeEnum.PHK_UNDUR_DIRI,
        );
        break;
      case PhkTypeCodeEnum.PHK_DITAHAN_PENJARA:
        template = this.draftSettingService.generateTemplate(
          {
            submissionPhk,
            employeeData,
            distribution: submissionPhk.distributions,
            signatory: approvers[2],
          },
          PhkTypeCodeEnum.PHK_DITAHAN_PENJARA,
        );
        break;
    }

    return template;
  }

  async getDraftSettingByJenisPhk(templateType: string) {
    return await this.draftSettingService.getDraftSettingByJenisPhk(
      templateType,
    );
  }

  async getFinalApproverSubmissionPhk(
    short_nik: string,
    submission_phk_type_code: string,
    agata: AgataHeaders,
  ) {
    const employee = await this.hcEmployeeService.getEmployeeByNik(
      short_nik,
      agata,
    );

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    const employeeCorporateBandCode =
      await this.settingService.findCorporateBandCodeByGrade(
        employee.grade_code,
      );

    if (!employeeCorporateBandCode) {
      throw new NotFoundException('Employee corporate band code not found');
    }

    const approvers = await this.configApprovalLetterPhkService
      .find({
        corporateBandCode: employeeCorporateBandCode.key,
        submissionPhkTypeCode: submission_phk_type_code as PhkTypeCodeEnum,
      })
      .then((item) => {
        return item.sort(
          (a, b) => a.sequenceApprovalNumber - b.sequenceApprovalNumber,
        );
      });

    if (!approvers.length) {
      throw new BadRequestException('Approver not found');
    }

    const approverHcEmployee = await this.hcEmployeeService.getListAllEmployee(
      {
        position_code: approvers.map((approver) => approver.positionCode),
        limit: 5,
        page: 1,
      },
      agata,
    );

    if (!approverHcEmployee.items.length) {
      throw new BadRequestException('Approver not found by positionCode');
    }

    // sort approverHcEmployee same as approvers order by positionCode
    approverHcEmployee.items.sort((a, b) => {
      const aApprover = approvers.find(
        (approver) => approver.positionCode === a.position_code,
      );
      const bApprover = approvers.find(
        (approver) => approver.positionCode === b.position_code,
      );
      return (
        aApprover.sequenceApprovalNumber - bApprover.sequenceApprovalNumber
      );
    });

    // return last approver
    return approverHcEmployee.items[approverHcEmployee.items.length - 1];
  }

  private async reassignTembusan(
    submissionPhk: SubmissionPhk,
    validTembusan: UpdateTembusanDto[],
  ) {
    const existingTembusan = await this.tembusan.findBySubmissionPhkId(
      submissionPhk.id,
    );
    const filterUpdatedData = validTembusan.filter((item) => item.id);
    const filterNewData = validTembusan.filter((item) => !item.id);
    const filterDeletedData = existingTembusan.filter(
      (existingData) =>
        !filterUpdatedData.some(
          (updatedData) => updatedData.id === existingData.id,
        ),
    );
    if (validTembusan.length > 0) {
      if (filterNewData.length > 0)
        await this.tembusan.createBulk(
          filterNewData.map((item) => ({
            ...item,
            submissionPhk,
            submissionPhkId: submissionPhk.id,
          })),
        );

      if (filterUpdatedData.length > 0) {
        await Promise.all(
          filterUpdatedData.map((item) => {
            this.tembusan.update(item);
          }),
        );
      }

      if (filterDeletedData.length > 0) {
        await Promise.all(
          filterDeletedData.map((item) => {
            this.tembusan.deleteById(item.id);
          }),
        );
      }
    }
  }

  private async reassignedApprovers(
    submissionPhk: SubmissionPhk,
    approvers: any[],
  ) {
    if (
      submissionPhk.submissionStatus === SubmissionPhkStatus.SURAT_PHK_DITOLAK
    ) {
      const existingApprovers =
        await this.approvalSubmissionPhkService.findBySubmissionPhkId(
          submissionPhk.id,
        );
      if (existingApprovers && existingApprovers.length > 0) {
        await Promise.all(
          existingApprovers.map((item: ApprovalSubmissionPhk) => {
            this.approvalSubmissionPhkService.update(item.id, {
              isApproved: null,
              submissionPhkId: submissionPhk.id,
              shortNik: item.shortNik,
            });
          }),
        );
      }
    } else {
      await Promise.all(
        approvers.map((item, i) => {
          this.approvalSubmissionPhkService.create({
            positionCode: item.position_code,
            shortNik: item.short_nik,
            submissionPhkId: submissionPhk.id,
            sequenceNumber: i + 1,
          });
        }),
      );
    }
  }
}
