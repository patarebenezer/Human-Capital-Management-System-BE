import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from 'src/app.module';
import { ApprovalSubmissionPhk } from 'src/modules/approval-submission-phk/entities/approval-submission-phk.entity';
import { ConfigApprovalLetterPhk } from 'src/modules/config-approval-letter-phk/entities/config-approval-letter-phk.entity';
import { CreateEmployeeChildDto } from 'src/modules/employee-child/dto/create-employee-child.dto';
import { EmployeeChild } from 'src/modules/employee-child/entities/employee-child.entity';
import { CreateEmployeeCoupleDto } from 'src/modules/employee-couple/dto/create-employee-couple.dto';
import { EmployeeCouple } from 'src/modules/employee-couple/entities/employee-couple.entity';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { HcEmployeeDetailDto } from 'src/modules/hc-employee/dto/detail-hc-employee';
import { HcEmployeeDto } from 'src/modules/hc-employee/dto/hc-employee';
import { HcEmployeeService } from 'src/modules/hc-employee/hc-employee.service';
import { Setting } from 'src/modules/settings/entities/setting.entity';
import { SubmissionPhkAbsen } from 'src/modules/submission-phk-absen/entities/submission-phk-absen.entity';
import { CreateSubmissionPhkCourtDto } from 'src/modules/submission-phk-criminal-court/dto/create-submission-phk-criminal-court.dto';
import { SubmissionPhkCourt } from 'src/modules/submission-phk-criminal-court/entities/submission-phk-criminal-court.entity';
import { CreateSubmissionPhkDetainedDto } from 'src/modules/submission-phk-detained/dto/create-submission-phk-detained.dto';
import { SubmissionPhkDetained } from 'src/modules/submission-phk-detained/entities/submission-phk-detained.entity';
import { CreateSubmissionPhkDieDto } from 'src/modules/submission-phk-die/dto/create-submission-phk.dto';
import { SubmissionPhkDie } from 'src/modules/submission-phk-die/entities/submission-phk-die.entity';
import { CreateSubmissionPhkDto } from 'src/modules/submission-phk/dto/create-submission-phk.dto';
import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import { CreateTembusanDto } from 'src/modules/tembusan/dto/create-tembusan.dto';
import { Distribution } from 'src/modules/tembusan/entities/tembusan.entity';
import { HttpExceptionFilter } from 'src/shared/filter/http-exception.filter';
import {
  PengajuEnum,
  PhkTypeCodeEnum,
  PhkTypeNameEnum,
  SubmissionPhkAbsenStageEnum,
  SubmissionPhkAbsenStatusEnum,
  SubmissionPhkStatus,
} from 'src/shared/utils/enum';
import * as request from 'supertest';
import { Repository } from 'typeorm';
import { initializeTransactionalContext } from 'typeorm-transactional';
import { initiateConfigApprovalsData } from './config-approval-data';
import { initiateSettingsData } from './settings-data';

jest.setTimeout(60000);
describe('SubmissionPhkAbsenController', () => {
  let app: INestApplication;
  let submissionPhkCourtRepository: Repository<SubmissionPhkCourt>;
  let submissionPhkDieRepository: Repository<SubmissionPhkDie>;
  let submissionPhkDetainedRepository: Repository<SubmissionPhkDetained>;
  let submissionPhkAbsenRepository: Repository<SubmissionPhkAbsen>;
  let submissionPhkRepository: Repository<SubmissionPhk>;
  let approvalSubmissionPhkRepository: Repository<ApprovalSubmissionPhk>;
  let configApprovalLetterPhk: Repository<ConfigApprovalLetterPhk>;
  let employeeRepository: Repository<Employee>;
  let employeeChildRepository: Repository<EmployeeChild>;
  let employeeCoupleRepository: Repository<EmployeeCouple>;
  let tembusanRepository: Repository<Distribution>;
  let hcEmployeeService: HcEmployeeService;
  let employees: HcEmployeeDto[];
  let approvers: HcEmployeeDto[];
  let employee: HcEmployeeDetailDto;
  let employeeLeader: HcEmployeeDetailDto;
  let configApprovalLetters: ConfigApprovalLetterPhk[];
  let settingRepository: Repository<Setting>;

  beforeAll(async () => {
    initializeTransactionalContext();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    //set IS_PUBLIC_KEY module ref to true for all controllers
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    submissionPhkCourtRepository = app.get<Repository<SubmissionPhkCourt>>(
      getRepositoryToken(SubmissionPhkCourt),
    );
    submissionPhkDetainedRepository = app.get<
      Repository<SubmissionPhkDetained>
    >(getRepositoryToken(SubmissionPhkDetained));
    submissionPhkDieRepository = app.get<Repository<SubmissionPhkDie>>(
      getRepositoryToken(SubmissionPhkDie),
    );
    submissionPhkAbsenRepository = app.get<Repository<SubmissionPhkAbsen>>(
      getRepositoryToken(SubmissionPhkAbsen),
    );
    submissionPhkRepository = app.get<Repository<SubmissionPhk>>(
      getRepositoryToken(SubmissionPhk),
    );
    approvalSubmissionPhkRepository = app.get<
      Repository<ApprovalSubmissionPhk>
    >(getRepositoryToken(ApprovalSubmissionPhk));

    employeeRepository = app.get<Repository<Employee>>(
      getRepositoryToken(Employee),
    );

    employeeChildRepository = app.get<Repository<EmployeeChild>>(
      getRepositoryToken(EmployeeChild),
    );

    employeeCoupleRepository = app.get<Repository<EmployeeCouple>>(
      getRepositoryToken(EmployeeCouple),
    );

    tembusanRepository = app.get<Repository<Distribution>>(
      getRepositoryToken(Distribution),
    );

    hcEmployeeService = app.get<HcEmployeeService>(HcEmployeeService);

    configApprovalLetterPhk = app.get<Repository<ConfigApprovalLetterPhk>>(
      getRepositoryToken(ConfigApprovalLetterPhk),
    );

    settingRepository = app.get<Repository<Setting>>(
      getRepositoryToken(Setting),
    );
  });

  beforeAll(async () => {
    await initiateSettingsData(settingRepository);
    await initiateConfigApprovalsData(configApprovalLetterPhk);

    employees = await hcEmployeeService.getAllEmployee(
      {
        page: 1,
        limit: 10,
      },
      {
        userId: '0987654321',
        clientId: '1234567890',
        reqId: '1234567890',
      },
    );

    employee = await hcEmployeeService.getEmployeeByNik(
      employees[0].short_nik,
      {
        userId: '0987654321',
        clientId: '1234567890',
        reqId: '1234567890',
      },
    );

    employeeLeader = await hcEmployeeService.getEmployeeByNik(
      employees[0].leader_code,
      {
        userId: '0987654321',
        clientId: '1234567890',
        reqId: '1234567890',
      },
    );

    configApprovalLetters = await configApprovalLetterPhk.find({
      where: {
        corporateBandCode: 'BOD-4',
        submissionPhkTypeCode: PhkTypeCodeEnum.PHK_PENGADILAN_PIDANA,
      },
      order: {
        sequenceApprovalNumber: 'ASC',
      },
    });

    const approvers1 = await hcEmployeeService.getAllEmployee(
      {
        position_code: [configApprovalLetters[0].positionCode],
        limit: 10,
        page: 1,
      },
      {
        userId: '0987654321',
        clientId: '1234567890',
        reqId: '1234567890',
      },
    );

    const approvers2 = await hcEmployeeService.getAllEmployee(
      {
        position_code: [configApprovalLetters[1].positionCode],
        limit: 10,
        page: 1,
      },
      {
        userId: '0987654321',
        clientId: '1234567890',
        reqId: '1234567890',
      },
    );

    const approvers3 = await hcEmployeeService.getAllEmployee(
      {
        position_code: [configApprovalLetters[2].positionCode],
        limit: 10,
        page: 1,
      },
      {
        userId: '0987654321',
        clientId: '1234567890',
        reqId: '1234567890',
      },
    );

    approvers = [approvers1[0], approvers2[0], approvers3[0]];
  });

  beforeEach(async () => {
    await approvalSubmissionPhkRepository.delete({});
    await tembusanRepository.delete({});
    await employeeRepository.delete({});
    await employeeChildRepository.delete({});
    await employeeCoupleRepository.delete({});
    await submissionPhkAbsenRepository.delete({});
    await submissionPhkDieRepository.delete({});
    await submissionPhkCourtRepository.delete({});
    await submissionPhkDetainedRepository.delete({});
    await submissionPhkRepository.delete({});
  });

  afterAll(async () => {
    await app.close();
  });

  it('should be defined', () => {
    expect(app).toBeDefined();
  });

  describe('PATCH :id/approval', () => {
    it('should approve submission phk absen', async () => {
      const submissionPhk = new SubmissionPhk();
      submissionPhk.short_nik = employees[0].short_nik;
      submissionPhk.start_date = new Date();
      submissionPhk.name = employees[0].name;
      submissionPhk.is_deleted = false;
      submissionPhk.submission_phk_type_code = 'PHK_MANGKIR';
      submissionPhk.submission_phk_type_name = 'Mangkir';
      submissionPhk.submission_phk_category_code = 'INVOLUNTARY';
      submissionPhk.submission_phk_category_name = 'InVoluntary';
      submissionPhk.corporate_band_code = employees[0].organization_code;
      submissionPhk.job_grade_code = employee.grade_code;
      submissionPhk.leader_nik = employeeLeader.short_nik;
      submissionPhk.indirect_leader_nik = employeeLeader.leader_code;
      submissionPhk.applicant = PengajuEnum.ADMIN;
      submissionPhk.submissionStatus =
        SubmissionPhkStatus.MENUNGGU_APPROVAL_ATASAN;
      const savedSubmissionPhk =
        await submissionPhkRepository.save(submissionPhk);

      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = employees[0].short_nik;
      submissionPhkAbsen.leaderShortNik = employees[0].leader_code;
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;
      submissionPhkAbsen.callStage =
        SubmissionPhkAbsenStageEnum.PENGAJUAN_SURAT_PHK;
      submissionPhkAbsen.callStatus =
        SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_WAITING_APPROVAL;
      submissionPhkAbsen.submissionPhk = savedSubmissionPhk;
      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);

      await request(app.getHttpServer())
        .patch(`/submission-phk/${savedSubmissionPhk.id}/approval`)
        .set('x-user-id', employeeLeader.leader_code)
        .send({
          isApproved: true,
        })
        .expect(200);

      const approvalSubmissionPhk =
        await approvalSubmissionPhkRepository.findOneBy({
          submissionPhkId: savedSubmissionPhk.id,
        });

      const submissionPhkAbsenDb = await submissionPhkAbsenRepository.findOneBy(
        {
          id: savedSubmissionPhkAbsen.id,
        },
      );

      expect(approvalSubmissionPhk.isApproved).toEqual(true);
      expect(approvalSubmissionPhk.shortNik).toEqual(
        employeeLeader.leader_code,
      );
      expect(submissionPhkAbsenDb.callStatus).toEqual(
        SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_SUBMITTED,
      );
    });
  });

  describe('GET /find/exit-tracking', () => {
    it('should return submission phk with approval submission approved', async () => {
      const submissionPhk = new SubmissionPhk();
      submissionPhk.short_nik = employees[0].short_nik;
      submissionPhk.start_date = new Date();
      submissionPhk.name = employees[0].name;
      submissionPhk.is_deleted = false;
      submissionPhk.submission_phk_type_code =
        PhkTypeCodeEnum.PHK_DITAHAN_PENJARA;
      submissionPhk.submission_phk_type_name =
        PhkTypeNameEnum.DITAHAN_PIHAK_BERWAJIB;
      submissionPhk.submission_phk_category_code = 'INVOLUNTARY';
      submissionPhk.submission_phk_category_name = 'InVoluntary';
      submissionPhk.corporate_band_code = employees[0].organization_code;
      submissionPhk.job_grade_code = employee.grade_code;
      submissionPhk.leader_nik = employeeLeader.short_nik;
      submissionPhk.indirect_leader_nik = employeeLeader.leader_code;
      submissionPhk.applicant = PengajuEnum.ADMIN;
      submissionPhk.submissionStatus = SubmissionPhkStatus.SK_PHK_BELUM_DIBUAT;
      const savedSubmissionPhk =
        await submissionPhkRepository.save(submissionPhk);

      const approvalSubmissionPhk = new ApprovalSubmissionPhk();
      approvalSubmissionPhk.submissionPhk = savedSubmissionPhk;
      approvalSubmissionPhk.submissionPhkId = savedSubmissionPhk.id;
      approvalSubmissionPhk.isApproved = true;
      approvalSubmissionPhk.shortNik = employeeLeader.leader_code;
      await approvalSubmissionPhkRepository.save(approvalSubmissionPhk);

      const response = await request(app.getHttpServer())
        .get(`/submission-phk/find/exit-tracking`)
        .set('x-user-id', employeeLeader.leader_code)
        .send({
          isApproved: true,
        })
        .expect(200);

      expect(response.body?.data?.items?.length).toEqual(1);
    });

    it('should return empty submission phk with approval submission approved', async () => {
      const submissionPhk = new SubmissionPhk();
      submissionPhk.short_nik = employees[0].short_nik;
      submissionPhk.start_date = new Date();
      submissionPhk.name = employees[0].name;
      submissionPhk.is_deleted = false;
      submissionPhk.submission_phk_type_code = 'PHK_MANGKIR';
      submissionPhk.submission_phk_type_name = 'Mangkir';
      submissionPhk.submission_phk_category_code = 'INVOLUNTARY';
      submissionPhk.submission_phk_category_name = 'InVoluntary';
      submissionPhk.corporate_band_code = employees[0].organization_code;
      submissionPhk.job_grade_code = employee.grade_code;
      submissionPhk.leader_nik = employeeLeader.short_nik;
      submissionPhk.indirect_leader_nik = employeeLeader.leader_code;
      submissionPhk.applicant = PengajuEnum.ADMIN;
      await submissionPhkRepository.save(submissionPhk);

      const response = await request(app.getHttpServer())
        .get(`/submission-phk/find/exit-tracking`)
        .set('x-user-id', employeeLeader.leader_code)
        .send({
          isApproved: true,
        })
        .expect(200);

      expect(response.body?.data?.items?.length).toEqual(0);
    });
  });

  describe('POST /submission-phk-die', () => {
    it('should create submission phk die', async () => {
      const createSubmissionPhkDto: CreateSubmissionPhkDto = {
        short_nik: employees[0].short_nik,
        start_date: new Date(),
        name: employees[0].name,
        is_deleted: false,
        corporate_band_code: employees[0].organization_code,
        job_grade_code: employee.grade_code,
        leader_nik: employeeLeader.short_nik,
        indirect_leader_nik: employeeLeader.leader_code,
      };

      const createSubmissionPhkDieDto: CreateSubmissionPhkDieDto = {
        shortNik: employees[0].short_nik,
        dateOfDeath: new Date(),
        deathCertificateNumber: '123456789',
        baseRetirementIncomePhdp: 10000000,
        retirementBenefitReceivedDate: new Date(),
      };

      const employeeChilds: CreateEmployeeChildDto[] = [
        {
          shortNik: employee.short_nik,
          name: employee.name,
          birthPlace: employee.pob,
          birthDate: new Date(employee.dob),
          gender: employee.gender,
          sequenceChild: 1,
        },
      ];

      const employeeCouple: CreateEmployeeCoupleDto = {
        shortNik: employeeLeader.short_nik,
        name: employeeLeader.name,
        birthPlace: employeeLeader.pob,
        birthDate: new Date(employeeLeader.dob),
        gender: employeeLeader.gender,
        sequenceCouple: 1,
      };

      const tembusan: CreateTembusanDto[] = [
        {
          positionName: 'Position Name',
          province: 'Province',
          city: 'City',
          district: 'District',
        },
      ];

      await request(app.getHttpServer())
        .post(`/submission-phk/submission-phk-die`)
        .set('x-user-id', employeeLeader.leader_code)
        .attach('dokumenAktaKematianFiles', 'test/test.pdf')
        .attach('offboardingTaskFiles', 'test/test.pdf')
        .field('submissionPhk', JSON.stringify(createSubmissionPhkDto))
        .field('submissionPhkDie', JSON.stringify(createSubmissionPhkDieDto))
        .field('employeeChilds', JSON.stringify(employeeChilds))
        .field('employeeCouple', JSON.stringify(employeeCouple))
        .field('tembusan', JSON.stringify(tembusan))
        .expect(201);

      const submissionPhkDb = await submissionPhkRepository.find({});
      expect(submissionPhkDb?.length).toEqual(1);
      expect(submissionPhkDb[0].submission_phk_type_code).toEqual(
        'PHK_MENINGGAL',
      );
      expect(submissionPhkDb[0].submission_phk_type_name).toEqual(
        'Meninggal Dunia',
      );
      expect(submissionPhkDb[0].applicant).toEqual(PengajuEnum.ADMIN);

      expect(submissionPhkDb[0].submission_phk_category_code).toEqual(
        'INVOLUNTARY',
      );
      expect(submissionPhkDb[0].submission_phk_category_name).toEqual(
        'InVoluntary',
      );

      const submissionPhkDieDb = await submissionPhkDieRepository.find({});
      expect(submissionPhkDieDb?.length).toEqual(1);
      expect(submissionPhkDieDb[0].submissionPhkId).toEqual(
        submissionPhkDb[0].id,
      );
      expect(submissionPhkDieDb[0].deathCertificateDocument).not.toBeNull();
      expect(submissionPhkDieDb[0].offboardingTaskFile).not.toBeNull();

      const employeeChildDb = await employeeChildRepository.find({});
      expect(employeeChildDb?.length).toEqual(1);

      const employeeCoupleDb = await employeeCoupleRepository.find({});
      expect(employeeCoupleDb?.length).toEqual(1);

      const employeeDb = await employeeRepository.find({});
      expect(employeeDb?.length).toEqual(1);

      const tembusanDb = await tembusanRepository.find({});
      expect(tembusanDb[0].submissionPhkId).toEqual(submissionPhkDb[0].id);
      expect(tembusanDb?.length).toEqual(1);
    });
  });

  describe('POST /submission-phk-court', () => {
    it('should create submission phk court', async () => {
      const createSubmissionPhkDto: CreateSubmissionPhkDto = {
        short_nik: employees[0].short_nik,
        start_date: new Date(),
        name: employees[0].name,
        is_deleted: false,
        corporate_band_code: employees[0].organization_code,
        job_grade_code: employee.grade_code,
        leader_nik: employeeLeader.short_nik,
        indirect_leader_nik: employeeLeader.leader_code,
      };

      const createSubmissionPhkCourtDto: CreateSubmissionPhkCourtDto = {
        shortNik: employees[0].short_nik,
        penalty: 'Hukuman',
        violation: 'Pelanggaran',
        caseNumber: 'Nomor Surat',
        issuedDate: new Date(),
        caseIssuer: 'Penerbit Surat',
      };

      const tembusan: CreateTembusanDto[] = [
        {
          positionName: 'Position Name',
          province: 'Province',
          city: 'City',
          district: 'District',
        },
      ];

      await request(app.getHttpServer())
        .post(`/submission-phk/submission-phk-court`)
        .set('x-user-id', employeeLeader.leader_code)
        .attach('offboardingTaskFiles', 'test/test.pdf')
        .field('submissionPhk', JSON.stringify(createSubmissionPhkDto))
        .field(
          'submissionPhkCourt',
          JSON.stringify(createSubmissionPhkCourtDto),
        )
        .field('tembusan', JSON.stringify(tembusan))
        .expect(201);

      const submissionPhkDb = await submissionPhkRepository.find({});
      expect(submissionPhkDb?.length).toEqual(1);
      expect(submissionPhkDb[0].submission_phk_type_code).toEqual(
        'PHK_PENGADILAN_PIDANA',
      );
      expect(submissionPhkDb[0].submission_phk_type_name).toEqual(
        'Diputus Bersalah Pengadilan Pidana',
      );
      expect(submissionPhkDb[0].applicant).toEqual(PengajuEnum.ADMIN);

      expect(submissionPhkDb[0].submission_phk_category_code).toEqual(
        'INVOLUNTARY',
      );
      expect(submissionPhkDb[0].submission_phk_category_name).toEqual(
        'InVoluntary',
      );

      const submissionPhkCourtDb = await submissionPhkCourtRepository.find({});
      expect(submissionPhkCourtDb?.length).toEqual(1);
      expect(submissionPhkCourtDb[0].submissionPhkId).toEqual(
        submissionPhkDb[0].id,
      );
      expect(submissionPhkCourtDb[0].offboardingTaskFile).not.toBeNull();

      const employeeDb = await employeeRepository.find({});
      expect(employeeDb?.length).toEqual(1);

      const tembusanDb = await tembusanRepository.find({});
      expect(tembusanDb[0].submissionPhkId).toEqual(submissionPhkDb[0].id);
      expect(tembusanDb?.length).toEqual(1);
    });
  });

  describe('POST /submission-phk-detained', () => {
    it('should create submission phk detained', async () => {
      const createSubmissionPhkDto: CreateSubmissionPhkDto = {
        short_nik: employees[0].short_nik,
        start_date: new Date(),
        name: employees[0].name,
        is_deleted: false,
        corporate_band_code: employees[0].organization_code,
        job_grade_code: employee.grade_code,
        leader_nik: employeeLeader.short_nik,
        indirect_leader_nik: employeeLeader.leader_code,
      };

      const createSubmissionPhkDetainedDto: CreateSubmissionPhkDetainedDto = {
        shortNik: employees[0].short_nik,
        penalty: 'Hukuman',
        violation: 'Pelanggaran',
        caseNumber: 'Nomor Surat',
        judicialInstitution: 'Instansi Kejaksaan',
        courtInstitution: 'Instansi Pengadilan',
        detentionDate: new Date(),
        caseIssuedAt: new Date(),
      };

      const tembusan: CreateTembusanDto[] = [
        {
          positionName: 'Position Name',
          province: 'Province',
          city: 'City',
          district: 'District',
        },
      ];

      await request(app.getHttpServer())
        .post(`/submission-phk/submission-phk-detained`)
        .set('x-user-id', employeeLeader.leader_code)
        .attach('offboardingTaskFiles', 'test/test.pdf')
        .field('submissionPhk', JSON.stringify(createSubmissionPhkDto))
        .field(
          'submissionPhkDetained',
          JSON.stringify(createSubmissionPhkDetainedDto),
        )
        .field('tembusan', JSON.stringify(tembusan))
        .expect(201);

      const submissionPhkDb = await submissionPhkRepository.find({});
      expect(submissionPhkDb?.length).toEqual(1);
      expect(submissionPhkDb[0].submission_phk_type_code).toEqual(
        'PHK_DITAHAN_PENJARA',
      );
      expect(submissionPhkDb[0].submission_phk_type_name).toEqual(
        'Ditahan Pihak Berwajib',
      );
      expect(submissionPhkDb[0].applicant).toEqual(PengajuEnum.ADMIN);

      expect(submissionPhkDb[0].submission_phk_category_code).toEqual(
        'INVOLUNTARY',
      );
      expect(submissionPhkDb[0].submission_phk_category_name).toEqual(
        'InVoluntary',
      );

      const submissionPhkDetainedDb =
        await submissionPhkDetainedRepository.find({});
      expect(submissionPhkDetainedDb?.length).toEqual(1);
      expect(submissionPhkDetainedDb[0].submissionPhkId).toEqual(
        submissionPhkDb[0].id,
      );

      const employeeDb = await employeeRepository.find({});
      expect(employeeDb?.length).toEqual(1);

      const tembusanDb = await tembusanRepository.find({});
      expect(tembusanDb[0].submissionPhkId).toEqual(submissionPhkDb[0].id);
      expect(tembusanDb?.length).toEqual(1);
    });
  });

  describe('POST /:id/send-sk-phk', () => {
    it('should send sk phk', async () => {
      const createSubmissionPhkDto: CreateSubmissionPhkDto = {
        short_nik: employees[0].short_nik,
        start_date: new Date(),
        name: employees[0].name,
        is_deleted: false,
        corporate_band_code: employees[0].organization_code,
        job_grade_code: employee.grade_code,
        leader_nik: employeeLeader.short_nik,
        indirect_leader_nik: employeeLeader.leader_code,
      };

      const createSubmissionPhkCourtDto: CreateSubmissionPhkCourtDto = {
        shortNik: employees[0].short_nik,
        penalty: 'Hukuman',
        violation: 'Pelanggaran',
        caseNumber: 'Nomor Surat',
        issuedDate: new Date(),
        caseIssuer: 'Penerbit Surat',
      };

      const tembusan: CreateTembusanDto[] = [
        {
          positionName: 'Position Name',
          province: 'Province',
          city: 'City',
          district: 'District',
        },
      ];

      const responseCourt = await request(app.getHttpServer())
        .post(`/submission-phk/submission-phk-court`)
        .set('x-user-id', employeeLeader.leader_code)
        .attach('offboardingTaskFiles', 'test/test.pdf')
        .field('submissionPhk', JSON.stringify(createSubmissionPhkDto))
        .field(
          'submissionPhkCourt',
          JSON.stringify(createSubmissionPhkCourtDto),
        )
        .field('tembusan', JSON.stringify(tembusan))
        .expect(201);

      await request(app.getHttpServer())
        .post(`/submission-phk/${responseCourt.body.data.id}/send-sk-phk`)
        .attach('file', 'test/test.pdf')
        .expect(201);

      const submissionPhkDb = await submissionPhkRepository.findOneBy({
        id: responseCourt.body.data.id,
      });

      expect(submissionPhkDb).not.toBeNull();

      expect(submissionPhkDb?.skPhkFile).not.toBeNull();
      expect(submissionPhkDb?.submissionStatus).toEqual(
        SubmissionPhkStatus.MENUNGGU_APPROVAL_SURAT_PHK,
      );
    });
  });

  describe('POST /:id/approval-surat-phk', () => {
    it('should send sk phk', async () => {
      const createSubmissionPhkDto: CreateSubmissionPhkDto = {
        short_nik: employees[0].short_nik,
        start_date: new Date(),
        name: employees[0].name,
        is_deleted: false,
        corporate_band_code: employees[0].organization_code,
        job_grade_code: employee.grade_code,
        leader_nik: employeeLeader.short_nik,
        indirect_leader_nik: employeeLeader.leader_code,
      };

      const createSubmissionPhkCourtDto: CreateSubmissionPhkCourtDto = {
        shortNik: employees[0].short_nik,
        penalty: 'Hukuman',
        violation: 'Pelanggaran',
        caseNumber: 'Nomor Surat',
        issuedDate: new Date(),
        caseIssuer: 'Penerbit Surat',
      };

      const tembusan: CreateTembusanDto[] = [
        {
          positionName: 'Position Name',
          province: 'Province',
          city: 'City',
          district: 'District',
        },
      ];

      const responseCourt = await request(app.getHttpServer())
        .post(`/submission-phk/submission-phk-court`)
        .set('x-user-id', employeeLeader.leader_code)
        .attach('offboardingTaskFiles', 'test/test.pdf')
        .field('submissionPhk', JSON.stringify(createSubmissionPhkDto))
        .field(
          'submissionPhkCourt',
          JSON.stringify(createSubmissionPhkCourtDto),
        )
        .field('tembusan', JSON.stringify(tembusan))
        .expect(201);

      await request(app.getHttpServer())
        .post(`/submission-phk/${responseCourt.body.data.id}/send-sk-phk`)
        .attach('file', 'test/test.pdf')
        .expect(201);

      let submissionPhkDb = await submissionPhkRepository.findOneBy({
        id: responseCourt.body.data.id,
      });

      expect(submissionPhkDb).not.toBeNull();

      expect(submissionPhkDb?.skPhkFile).not.toBeNull();
      expect(submissionPhkDb?.submissionStatus).toEqual(
        SubmissionPhkStatus.MENUNGGU_APPROVAL_SURAT_PHK,
      );

      let approvals = await approvalSubmissionPhkRepository.find({
        where: { submissionPhkId: responseCourt.body.data.id },
      });

      for (const approver of approvers) {
        await request(app.getHttpServer())
          .patch(
            `/submission-phk/${responseCourt.body.data.id}/approval-surat-phk`,
          )
          .set('x-user-id', approver.short_nik)
          .send({
            isApproved: true,
          })
          .expect(200);
      }

      submissionPhkDb = await submissionPhkRepository.findOne({
        where: { id: responseCourt.body.data.id },
      });

      approvals = await approvalSubmissionPhkRepository.find({
        where: {
          submissionPhkId: responseCourt.body.data.id,
          shortNik: approvals[0].shortNik,
        },
      });

      expect(approvals[0].isApproved).toBeTruthy();
      expect(submissionPhkDb.submissionStatus).toEqual(
        SubmissionPhkStatus.SURAT_PHK_BELUM_DIKIRIM,
      );
    });
  });

  describe('POST /:id/send-surat-phk', () => {
    it('should send sk phk', async () => {
      const createSubmissionPhkDto: CreateSubmissionPhkDto = {
        short_nik: employees[0].short_nik,
        start_date: new Date(),
        name: employees[0].name,
        is_deleted: false,
        corporate_band_code: employees[0].organization_code,
        job_grade_code: employee.grade_code,
        leader_nik: employeeLeader.short_nik,
        indirect_leader_nik: employeeLeader.leader_code,
      };

      const createSubmissionPhkCourtDto: CreateSubmissionPhkCourtDto = {
        shortNik: employees[0].short_nik,
        penalty: 'Hukuman',
        violation: 'Pelanggaran',
        caseNumber: 'Nomor Surat',
        issuedDate: new Date(),
        caseIssuer: 'Penerbit Surat',
      };

      const tembusan: CreateTembusanDto[] = [
        {
          positionName: 'Position Name',
          province: 'Province',
          city: 'City',
          district: 'District',
        },
      ];

      const responseCourt = await request(app.getHttpServer())
        .post(`/submission-phk/submission-phk-court`)
        .set('x-user-id', employeeLeader.leader_code)
        .attach('offboardingTaskFiles', 'test/test.pdf')
        .field('submissionPhk', JSON.stringify(createSubmissionPhkDto))
        .field(
          'submissionPhkCourt',
          JSON.stringify(createSubmissionPhkCourtDto),
        )
        .field('tembusan', JSON.stringify(tembusan))
        .expect(201);

      await request(app.getHttpServer())
        .post(`/submission-phk/${responseCourt.body.data.id}/send-sk-phk`)
        .attach('file', 'test/test.pdf')
        .expect(201);

      let submissionPhkDb = await submissionPhkRepository.findOneBy({
        id: responseCourt.body.data.id,
      });

      expect(submissionPhkDb).not.toBeNull();

      expect(submissionPhkDb?.skPhkFile).not.toBeNull();
      expect(submissionPhkDb?.submissionStatus).toEqual(
        SubmissionPhkStatus.MENUNGGU_APPROVAL_SURAT_PHK,
      );

      let approvals = await approvalSubmissionPhkRepository.find({
        where: { submissionPhkId: responseCourt.body.data.id },
      });

      for (const approver of approvers) {
        await request(app.getHttpServer())
          .patch(
            `/submission-phk/${responseCourt.body.data.id}/approval-surat-phk`,
          )
          .set('x-user-id', approver.short_nik)
          .send({
            isApproved: true,
          })
          .expect(200);
      }

      submissionPhkDb = await submissionPhkRepository.findOne({
        where: { id: responseCourt.body.data.id },
      });

      approvals = await approvalSubmissionPhkRepository.find({
        where: {
          submissionPhkId: responseCourt.body.data.id,
          shortNik: approvals[0].shortNik,
        },
      });

      expect(approvals[0].isApproved).toBeTruthy();
      expect(submissionPhkDb.submissionStatus).toEqual(
        SubmissionPhkStatus.SURAT_PHK_BELUM_DIKIRIM,
      );

      await request(app.getHttpServer())
        .post(`/submission-phk/${responseCourt.body.data.id}/send-surat-phk`)
        .attach('file', 'test/test.pdf')
        .expect(201);

      submissionPhkDb = await submissionPhkRepository.findOneBy({
        id: responseCourt.body.data.id,
      });

      expect(submissionPhkDb).not.toBeNull();

      expect(submissionPhkDb?.skPhkFile).not.toBeNull();
      expect(submissionPhkDb?.submissionStatus).toEqual(
        SubmissionPhkStatus.SURAT_PHK_TELAH_DIKIRIM,
      );
    });
  });
});
