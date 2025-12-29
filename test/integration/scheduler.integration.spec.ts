import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from 'src/app.module';
import { EmployeeAbsen } from 'src/modules/employee-absen/entities/employee-absen.entity';
import { Setting } from 'src/modules/settings/entities/setting.entity';
import { SubmissionPhkAbsen } from 'src/modules/submission-phk-absen/entities/submission-phk-absen.entity';
import { HttpExceptionFilter } from 'src/shared/filter/http-exception.filter';
import {
  SettingKeyEnum,
  SubmissionPhkAbsenStageEnum,
  SubmissionPhkAbsenStatusEnum,
} from 'src/shared/utils/enum';
import * as request from 'supertest';
import { Repository } from 'typeorm';

describe('SchedulerController', () => {
  let app: INestApplication;
  let settingRepository: Repository<Setting>;
  let tempAbsensiRepository: Repository<EmployeeAbsen>;
  let callLetterRepository: Repository<SubmissionPhkAbsen>;

  beforeAll(async () => {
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

    settingRepository = app.get<Repository<Setting>>(
      getRepositoryToken(Setting),
    );
    tempAbsensiRepository = app.get<Repository<EmployeeAbsen>>(
      getRepositoryToken(EmployeeAbsen),
    );
    callLetterRepository = app.get<Repository<SubmissionPhkAbsen>>(
      getRepositoryToken(SubmissionPhkAbsen),
    );
  });

  beforeEach(async () => {
    await settingRepository.delete({});
    await tempAbsensiRepository.delete({});
    await callLetterRepository.delete({});

    await settingRepository.save([
      {
        key: SettingKeyEnum.ABSENT_COUNT_STAGE_1,
        value: '5',
      },
      {
        key: SettingKeyEnum.ABSENT_COUNT_STAGE_2,
        value: '2',
      },
      {
        key: SettingKeyEnum.ABSENT_COUNT_PENGAJUAN_SURAT_PHK,
        value: '3',
      },
    ]);
  });

  afterAll(async () => {
    await app.close();
  });

  it('should be defined', () => {
    expect(app).toBeDefined();
  });

  describe('POST /scheduler/sync-absensi', () => {
    it('should add new call letter', async () => {
      const tempAbsensi = await tempAbsensiRepository.save({
        shortNik: '123456',
        longNik: '123456',
        email: '123456@example.com',
        name: 'John Doe',
        totalAbsen: 6,
        branchCode: 'BR001',
        branchName: 'Branch 1',
        corporateBandCode: 'CB001',
        corporateBandName: 'Corporate Band 1',
        jobCode: 'JOB001',
        jobName: 'Job 1',
        positionCode: 'POS001',
        positionName: 'Position 1',
        primaryPhone: '08123456789',
        leaderCode: 'LEADER001',
        leaderName: 'Leader 1',
        jobGradeCode: 'JG001',
        jobGradeName: 'Job Grade 1',
        officeTypeCode: 'OT001',
        officeTypeName: 'Office Type 1',
        organizationCode: 'ORG001',
        organizationName: 'Organization 1',
        personGradeCode: 'PG001',
        personGradeName: 'Person Grade 1',
        status: 'ACTIVE',
      });

      await request(app.getHttpServer())
        .post('/scheduler/sync-absensi')
        .expect(201);

      const callLetter = await callLetterRepository.findOne({
        where: { shortNik: tempAbsensi.shortNik },
      });

      expect(callLetter).toBeDefined();
      expect(callLetter.shortNik).toEqual(tempAbsensi.shortNik);
      expect(callLetter.leaderShortNik).toEqual(tempAbsensi.leaderCode);
      expect(callLetter.absentCount).toEqual(tempAbsensi.totalAbsen);
      expect(callLetter.email).toEqual(tempAbsensi.email);
      expect(callLetter.name).toEqual(tempAbsensi.name);

      const tempAbsensiAfter = await tempAbsensiRepository.findOne({
        where: { shortNik: tempAbsensi.shortNik },
      });

      expect(tempAbsensiAfter.isSync).toEqual(true);
    });

    it('should update call letter stage 1 to stage 2', async () => {
      const tempAbsensi = await tempAbsensiRepository.save({
        shortNik: '123456',
        longNik: '123456',
        email: '123456@example.com',
        name: 'John Doe',
        totalAbsen: 8,
        leaderNik: '654321',
        branchCode: 'BR001',
        branchName: 'Branch 1',
        corporateBandCode: 'CB001',
        corporateBandName: 'Corporate Band 1',
        jobCode: 'JOB001',
        jobName: 'Job 1',
        positionCode: 'POS001',
        positionName: 'Position 1',
        primaryPhone: '08123456789',
        leaderCode: 'LEADER001',
        leaderName: 'Leader 1',
        jobGradeCode: 'JG001',
        jobGradeName: 'Job Grade 1',
        officeTypeCode: 'OT001',
        officeTypeName: 'Office Type 1',
        organizationCode: 'ORG001',
        organizationName: 'Organization 1',
        personGradeCode: 'PG001',
        personGradeName: 'Person Grade 1',
        status: 'ACTIVE',
      });

      const callLetter = new SubmissionPhkAbsen();
      callLetter.shortNik = tempAbsensi.shortNik;
      callLetter.leaderShortNik = tempAbsensi.leaderNik;
      callLetter.name = tempAbsensi.name;
      callLetter.email = tempAbsensi.email;
      callLetter.absentCount = tempAbsensi.totalAbsen;
      callLetter.absentCountStage1 = 5;
      callLetter.callStage = SubmissionPhkAbsenStageEnum.STAGE_1;
      callLetter.callStatus = SubmissionPhkAbsenStatusEnum.STAGE_1_SUBMITTED;

      await callLetterRepository.save(callLetter);

      await request(app.getHttpServer())
        .post('/scheduler/sync-absensi')
        .expect(201);

      const updatedCallLetter = await callLetterRepository.findOne({
        where: { shortNik: callLetter.shortNik },
      });

      expect(updatedCallLetter).toBeDefined();
      expect(updatedCallLetter.shortNik).toEqual(tempAbsensi.shortNik);
      expect(updatedCallLetter.leaderShortNik).toEqual(tempAbsensi.leaderNik);
      expect(updatedCallLetter.absentCount).toEqual(tempAbsensi.totalAbsen);
      expect(updatedCallLetter.email).toEqual(tempAbsensi.email);
      expect(updatedCallLetter.name).toEqual(tempAbsensi.name);
      expect(updatedCallLetter.callStage).toEqual(
        SubmissionPhkAbsenStageEnum.STAGE_2,
      );
      expect(updatedCallLetter.callStatus).toEqual(
        SubmissionPhkAbsenStatusEnum.STAGE_2_PENDING,
      );

      const tempAbsensiAfter = await tempAbsensiRepository.findOne({
        where: { shortNik: tempAbsensi.shortNik },
      });

      expect(tempAbsensiAfter.isSync).toEqual(true);
    });

    it('should not update call letter stage 1 to stage 2', async () => {
      const tempAbsensi = await tempAbsensiRepository.save({
        shortNik: '123456',
        longNik: '123456',
        email: '123456@example.com',
        name: 'John Doe',
        totalAbsen: 6,
        leaderNik: '654321',
        branchCode: 'BR001',
        branchName: 'Branch 1',
        corporateBandCode: 'CB001',
        corporateBandName: 'Corporate Band 1',
        jobCode: 'JOB001',
        jobName: 'Job 1',
        positionCode: 'POS001',
        positionName: 'Position 1',
        primaryPhone: '08123456789',
        leaderCode: 'LEADER001',
        leaderName: 'Leader 1',
        jobGradeCode: 'JG001',
        jobGradeName: 'Job Grade 1',
        officeTypeCode: 'OT001',
        officeTypeName: 'Office Type 1',
        organizationCode: 'ORG001',
        organizationName: 'Organization 1',
        personGradeCode: 'PG001',
        personGradeName: 'Person Grade 1',
        status: 'ACTIVE',
      });

      const callLetter = new SubmissionPhkAbsen();
      callLetter.shortNik = tempAbsensi.shortNik;
      callLetter.leaderShortNik = tempAbsensi.leaderNik;
      callLetter.name = tempAbsensi.name;
      callLetter.email = tempAbsensi.email;
      callLetter.absentCount = tempAbsensi.totalAbsen;
      callLetter.absentCountStage1 = 5;
      callLetter.callStage = SubmissionPhkAbsenStageEnum.STAGE_1;
      callLetter.callStatus = SubmissionPhkAbsenStatusEnum.STAGE_1_SUBMITTED;

      await callLetterRepository.save(callLetter);

      await request(app.getHttpServer())
        .post('/scheduler/sync-absensi')
        .expect(201);

      const updatedCallLetter = await callLetterRepository.findOne({
        where: { shortNik: callLetter.shortNik },
      });

      expect(updatedCallLetter).toBeDefined();
      expect(updatedCallLetter.shortNik).toEqual(tempAbsensi.shortNik);
      expect(updatedCallLetter.leaderShortNik).toEqual(tempAbsensi.leaderNik);
      expect(updatedCallLetter.absentCount).toEqual(tempAbsensi.totalAbsen);
      expect(updatedCallLetter.email).toEqual(tempAbsensi.email);
      expect(updatedCallLetter.name).toEqual(tempAbsensi.name);
      expect(updatedCallLetter.callStage).toEqual(
        SubmissionPhkAbsenStageEnum.STAGE_1,
      );
      expect(updatedCallLetter.callStatus).toEqual(
        SubmissionPhkAbsenStatusEnum.STAGE_1_SUBMITTED,
      );

      const tempAbsensiAfter = await tempAbsensiRepository.findOne({
        where: { shortNik: tempAbsensi.shortNik },
      });

      expect(tempAbsensiAfter.isSync).toEqual(true);
    });

    it('should update call letter stage 2 to stage phk', async () => {
      const tempAbsensi = await tempAbsensiRepository.save({
        shortNik: '123456',
        longNik: '123456',
        email: '123456@example.com',
        name: 'John Doe',
        totalAbsen: 11,
        leaderNik: '654321',
        branchCode: 'BR001',
        branchName: 'Branch 1',
        corporateBandCode: 'CB001',
        corporateBandName: 'Corporate Band 1',
        jobCode: 'JOB001',
        jobName: 'Job 1',
        positionCode: 'POS001',
        positionName: 'Position 1',
        primaryPhone: '08123456789',
        leaderCode: 'LEADER001',
        leaderName: 'Leader 1',
        jobGradeCode: 'JG001',
        jobGradeName: 'Job Grade 1',
        officeTypeCode: 'OT001',
        officeTypeName: 'Office Type 1',
        organizationCode: 'ORG001',
        organizationName: 'Organization 1',
        personGradeCode: 'PG001',
        personGradeName: 'Person Grade 1',
        status: 'ACTIVE',
      });

      const callLetter = new SubmissionPhkAbsen();
      callLetter.shortNik = tempAbsensi.shortNik;
      callLetter.leaderShortNik = tempAbsensi.leaderNik;
      callLetter.name = tempAbsensi.name;
      callLetter.email = tempAbsensi.email;
      callLetter.absentCount = tempAbsensi.totalAbsen;
      callLetter.absentCountStage1 = 5;
      callLetter.absentCountStage2 = 8;
      callLetter.callStage = SubmissionPhkAbsenStageEnum.STAGE_2;
      callLetter.callStatus = SubmissionPhkAbsenStatusEnum.STAGE_2_PENDING;

      await callLetterRepository.save(callLetter);

      await request(app.getHttpServer())
        .post('/scheduler/sync-absensi')
        .expect(201);

      const updatedCallLetter = await callLetterRepository.findOne({
        where: { shortNik: callLetter.shortNik },
      });

      expect(updatedCallLetter).toBeDefined();
      expect(updatedCallLetter.shortNik).toEqual(tempAbsensi.shortNik);
      expect(updatedCallLetter.leaderShortNik).toEqual(tempAbsensi.leaderNik);
      expect(updatedCallLetter.absentCount).toEqual(tempAbsensi.totalAbsen);
      expect(updatedCallLetter.email).toEqual(tempAbsensi.email);
      expect(updatedCallLetter.name).toEqual(tempAbsensi.name);
      expect(updatedCallLetter.callStage).toEqual(
        SubmissionPhkAbsenStageEnum.PENGAJUAN_SURAT_PHK,
      );
      expect(updatedCallLetter.callStatus).toEqual(
        SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_PENDING,
      );

      const tempAbsensiAfter = await tempAbsensiRepository.findOne({
        where: { shortNik: tempAbsensi.shortNik },
      });

      expect(tempAbsensiAfter.isSync).toEqual(true);
    });

    it('should not update call letter stage 2 to stage phk', async () => {
      const tempAbsensi = await tempAbsensiRepository.save({
        shortNik: '123456',
        longNik: '123456',
        email: '123456@example.com',
        name: 'John Doe',
        totalAbsen: 9,
        leaderNik: '654321',
        branchCode: 'BR001',
        branchName: 'Branch 1',
        corporateBandCode: 'CB001',
        corporateBandName: 'Corporate Band 1',
        jobCode: 'JOB001',
        jobName: 'Job 1',
        positionCode: 'POS001',
        positionName: 'Position 1',
        primaryPhone: '08123456789',
        leaderCode: 'LEADER001',
        leaderName: 'Leader 1',
        jobGradeCode: 'JG001',
        jobGradeName: 'Job Grade 1',
        officeTypeCode: 'OT001',
        officeTypeName: 'Office Type 1',
        organizationCode: 'ORG001',
        organizationName: 'Organization 1',
        personGradeCode: 'PG001',
        personGradeName: 'Person Grade 1',
        status: 'ACTIVE',
      });

      const callLetter = new SubmissionPhkAbsen();
      callLetter.shortNik = tempAbsensi.shortNik;
      callLetter.leaderShortNik = tempAbsensi.leaderNik;
      callLetter.name = tempAbsensi.name;
      callLetter.email = tempAbsensi.email;
      callLetter.absentCount = tempAbsensi.totalAbsen;
      callLetter.absentCountStage1 = 5;
      callLetter.absentCountStage2 = 7;
      callLetter.callStage = SubmissionPhkAbsenStageEnum.STAGE_2;
      callLetter.callStatus = SubmissionPhkAbsenStatusEnum.STAGE_2_PENDING;

      await callLetterRepository.save(callLetter);

      await request(app.getHttpServer())
        .post('/scheduler/sync-absensi')
        .expect(201);

      const updatedCallLetter = await callLetterRepository.findOne({
        where: { shortNik: callLetter.shortNik },
      });

      expect(updatedCallLetter).toBeDefined();
      expect(updatedCallLetter.shortNik).toEqual(tempAbsensi.shortNik);
      expect(updatedCallLetter.leaderShortNik).toEqual(tempAbsensi.leaderNik);
      expect(updatedCallLetter.absentCount).toEqual(tempAbsensi.totalAbsen);
      expect(updatedCallLetter.email).toEqual(tempAbsensi.email);
      expect(updatedCallLetter.name).toEqual(tempAbsensi.name);
      expect(updatedCallLetter.callStage).toEqual(
        SubmissionPhkAbsenStageEnum.STAGE_2,
      );
      expect(updatedCallLetter.callStatus).toEqual(
        SubmissionPhkAbsenStatusEnum.STAGE_2_PENDING,
      );

      const tempAbsensiAfter = await tempAbsensiRepository.findOne({
        where: { shortNik: tempAbsensi.shortNik },
      });

      expect(tempAbsensiAfter.isSync).toEqual(true);
    });
  });
});
