import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from 'src/app.module';
import { HcEmployeeDto } from 'src/modules/hc-employee/dto/hc-employee';
import { HcEmployeeService } from 'src/modules/hc-employee/hc-employee.service';
import { Setting } from 'src/modules/settings/entities/setting.entity';
import { SubmissionPhkAbsen } from 'src/modules/submission-phk-absen/entities/submission-phk-absen.entity';
import { HttpExceptionFilter } from 'src/shared/filter/http-exception.filter';
import {
  SubmissionPhkAbsenStageEnum,
  SubmissionPhkAbsenStatusEnum,
} from 'src/shared/utils/enum';
import * as request from 'supertest';
import { Repository } from 'typeorm';
import { initializeTransactionalContext } from 'typeorm-transactional';
import { v4 as uuidv4 } from 'uuid';
import { initiateSettingsData } from './settings-data';

describe('SubmissionPhkAbsenController', () => {
  let app: INestApplication;
  let submissionPhkAbsenRepository: Repository<SubmissionPhkAbsen>;
  let settingRepository: Repository<Setting>;
  let hcEmployeeService: HcEmployeeService;
  let employees: HcEmployeeDto[];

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

    submissionPhkAbsenRepository = app.get<Repository<SubmissionPhkAbsen>>(
      getRepositoryToken(SubmissionPhkAbsen),
    );
    settingRepository = app.get<Repository<Setting>>(
      getRepositoryToken(Setting),
    );
    hcEmployeeService = app.get<HcEmployeeService>(HcEmployeeService);
  });

  beforeAll(async () => {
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
    await initiateSettingsData(settingRepository);
  });

  beforeEach(async () => {
    await submissionPhkAbsenRepository.delete({});
  });

  afterAll(async () => {
    await app.close();
  });

  it('should be defined', () => {
    expect(app).toBeDefined();
  });

  describe('GET /submission-phk-absen', () => {
    it('should return a list of call letters', async () => {
      const submissionPhkAbsen1 = new SubmissionPhkAbsen();
      submissionPhkAbsen1.shortNik = '1234567890';
      submissionPhkAbsen1.leaderShortNik = '0987654321';
      submissionPhkAbsen1.name = 'John Doe';
      submissionPhkAbsen1.email = 'eYHt6@example.com';
      submissionPhkAbsen1.absentCount = 5;

      const submissionPhkAbsen2 = new SubmissionPhkAbsen();
      submissionPhkAbsen2.shortNik = '1111111111';
      submissionPhkAbsen2.leaderShortNik = '0987654321';
      submissionPhkAbsen2.name = 'Robert Smith';
      submissionPhkAbsen2.email = 't3hYB@example.com';
      submissionPhkAbsen2.absentCount = 3;

      await submissionPhkAbsenRepository.save([
        submissionPhkAbsen1,
        submissionPhkAbsen2,
      ]);

      const response = await request(app.getHttpServer())
        .get('/submission-phk-absen')
        .set('x-user-id', '0987654321')
        .expect(200);

      expect(response.body.data?.items).toBeInstanceOf(Array);
      expect(response.body.data?.items.length).toBe(2);
      expect(response.body.data?.items[0].shortNik).toBe('1234567890');
      expect(response.body.data?.items[0].name).toBe('John Doe');
      expect(response.body.data?.items[1].shortNik).toBe('1111111111');
      expect(response.body.data?.items[1].name).toBe('Robert Smith');
    });

    it('should return an empty list if no call letters exist', async () => {
      const response = await request(app.getHttpServer())
        .get('/submission-phk-absen')
        .set('x-user-id', '0987654321')
        .expect(200);

      expect(response.body.data?.items).toBeInstanceOf(Array);
      expect(response.body.data?.items.length).toBe(0);
    });

    it('should return an empty list if no call letters exist for the given leader', async () => {
      const submissionPhkAbsen1 = new SubmissionPhkAbsen();
      submissionPhkAbsen1.shortNik = '1234567890';
      submissionPhkAbsen1.leaderShortNik = '2222222222';
      submissionPhkAbsen1.name = 'John Doe';
      submissionPhkAbsen1.email = 'eYHt6@example.com';
      submissionPhkAbsen1.absentCount = 5;

      const submissionPhkAbsen2 = new SubmissionPhkAbsen();
      submissionPhkAbsen2.shortNik = '1111111111';
      submissionPhkAbsen2.leaderShortNik = '2222222222';
      submissionPhkAbsen2.name = 'Robert Smith';
      submissionPhkAbsen2.email = 't3hYB@example.com';
      submissionPhkAbsen2.absentCount = 3;

      await submissionPhkAbsenRepository.save([
        submissionPhkAbsen1,
        submissionPhkAbsen2,
      ]);

      const response = await request(app.getHttpServer())
        .get('/submission-phk-absen')
        .set('x-user-id', '0987654321')
        .expect(200);

      expect(response.body.data?.items).toBeInstanceOf(Array);
      expect(response.body.data?.items.length).toBe(0);
    });
  });

  describe('DELETE /submission-phk-absen/:id', () => {
    it('should delete a call letter', async () => {
      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = '1234567890';
      submissionPhkAbsen.leaderShortNik = '0987654321';
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;

      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);
      await request(app.getHttpServer())
        .delete(`/submission-phk-absen/${savedSubmissionPhkAbsen.id}`)
        .set('x-user-id', '0987654321')
        .expect(200);

      const deletedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.findOne({
          where: { id: savedSubmissionPhkAbsen.id },
          withDeleted: true,
        });

      expect(deletedSubmissionPhkAbsen).toBeDefined();
      expect(deletedSubmissionPhkAbsen.deletedAt).toBeDefined();
      expect(deletedSubmissionPhkAbsen.deletedAt).not.toBeNull();
    });

    it('should return 404 if call letter not found', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/submission-phk-absen/${uuidv4()}`)
        .set('x-user-id', '0987654321')
        .expect(404);

      expect(response.body.responseDesc).toBe('Call letter not found');
    });

    it('should return 404 if call letter not found for the given leader', async () => {
      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = '1234567890';
      submissionPhkAbsen.leaderShortNik = '2222222222';
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;
      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);
      const response = await request(app.getHttpServer())
        .delete(`/submission-phk-absen/${savedSubmissionPhkAbsen.id}`)
        .set('x-user-id', '0987654321')
        .expect(404);

      expect(response.body.responseDesc).toBe('Call letter not found');
      const deletedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.findOne({
          where: { id: savedSubmissionPhkAbsen.id },
          withDeleted: true,
        });

      expect(deletedSubmissionPhkAbsen).toBeDefined();
      expect(deletedSubmissionPhkAbsen.deletedAt).toBeNull();
    });
  });

  describe('PATCH /submission-phk-absen/:id/send', () => {
    it('should send a call letter', async () => {
      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = '1234567890';
      submissionPhkAbsen.leaderShortNik = '0987654321';
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;
      submissionPhkAbsen.callStage = SubmissionPhkAbsenStageEnum.STAGE_1;
      submissionPhkAbsen.callStatus =
        SubmissionPhkAbsenStatusEnum.STAGE_1_PENDING;
      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);

      await request(app.getHttpServer())
        .patch(`/submission-phk-absen/${savedSubmissionPhkAbsen.id}/send`)
        .set('x-user-id', '0987654321')
        .attach('file', 'test/test.pdf')
        .expect(200);

      const updatedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.findOne({
          where: { id: savedSubmissionPhkAbsen.id },
        });

      expect(updatedSubmissionPhkAbsen).toBeDefined();
      expect(updatedSubmissionPhkAbsen.callStatus).toBe(
        SubmissionPhkAbsenStatusEnum.STAGE_1_SUBMITTED,
      );
      expect(updatedSubmissionPhkAbsen.callStage).toBe(
        SubmissionPhkAbsenStageEnum.STAGE_1,
      );
      expect(updatedSubmissionPhkAbsen.absentCountStage1).toBe(5);
      expect(updatedSubmissionPhkAbsen.stage1FileUrl).toBeDefined();
      expect(updatedSubmissionPhkAbsen.stage1FileUrl).not.toBeNull();
    });

    it('should send a call letter for PENGAJUAN_SURAT_PHK', async () => {
      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = employees[0].short_nik;
      submissionPhkAbsen.leaderShortNik = employees[0].leader_code;
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;
      submissionPhkAbsen.callStage =
        SubmissionPhkAbsenStageEnum.PENGAJUAN_SURAT_PHK;
      submissionPhkAbsen.callStatus =
        SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_PENDING;
      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);

      await request(app.getHttpServer())
        .patch(`/submission-phk-absen/${savedSubmissionPhkAbsen.id}/send`)
        .set('x-user-id', employees[0].leader_code)
        .attach('file', 'test/test.pdf')
        .expect(200);

      const updatedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.findOne({
          where: { id: savedSubmissionPhkAbsen.id },
        });

      expect(updatedSubmissionPhkAbsen).toBeDefined();
      expect(updatedSubmissionPhkAbsen.callStatus).toBe(
        SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_WAITING_APPROVAL,
      );
      expect(updatedSubmissionPhkAbsen.callStage).toBe(
        SubmissionPhkAbsenStageEnum.PENGAJUAN_SURAT_PHK,
      );
      expect(updatedSubmissionPhkAbsen.absentCountPhkSubmission).toBe(5);
      expect(updatedSubmissionPhkAbsen.phkFileUrl).not.toBeNull();
      expect(updatedSubmissionPhkAbsen.submissionPhkId).toBeDefined();
    });

    it('should return 404 if call letter not found', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/submission-phk-absen/${uuidv4()}/send`)
        .set('x-user-id', '0987654321')
        .attach('file', 'test/test.pdf')
        .expect(404);

      expect(response.body.responseDesc).toBe('Call letter not found');
    });

    it('should return 404 if call letter not found for the given leader', async () => {
      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = '1234567890';
      submissionPhkAbsen.leaderShortNik = '2222222222';
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;
      submissionPhkAbsen.callStage = SubmissionPhkAbsenStageEnum.STAGE_1;
      submissionPhkAbsen.callStatus =
        SubmissionPhkAbsenStatusEnum.STAGE_1_PENDING;
      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);
      const response = await request(app.getHttpServer())
        .patch(`/submission-phk-absen/${savedSubmissionPhkAbsen.id}/send`)
        .set('x-user-id', '0987654321')
        .attach('file', 'test/test.pdf')
        .expect(404);
      expect(response.body.responseDesc).toBe('Call letter not found');
    });

    it('should return 400 if file is not provided', async () => {
      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = '1234567890';
      submissionPhkAbsen.leaderShortNik = '0987654321';
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;
      submissionPhkAbsen.callStage = SubmissionPhkAbsenStageEnum.STAGE_1;
      submissionPhkAbsen.callStatus =
        SubmissionPhkAbsenStatusEnum.STAGE_1_PENDING;
      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);
      const response = await request(app.getHttpServer())
        .patch(`/submission-phk-absen/${savedSubmissionPhkAbsen.id}/send`)
        .set('x-user-id', '0987654321')
        .expect(400);

      expect(response.body.responseDesc).toBe('File is required');
    });

    it('should return 400 if call letter has already been sent', async () => {
      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = '1234567890';
      submissionPhkAbsen.leaderShortNik = '0987654321';
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;
      submissionPhkAbsen.callStage = SubmissionPhkAbsenStageEnum.STAGE_1;
      submissionPhkAbsen.callStatus =
        SubmissionPhkAbsenStatusEnum.STAGE_1_SUBMITTED;
      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);
      const response = await request(app.getHttpServer())
        .patch(`/submission-phk-absen/${savedSubmissionPhkAbsen.id}/send`)
        .set('x-user-id', '0987654321')
        .attach('file', 'test/test.pdf')
        .expect(400);
      expect(response.body.responseDesc).toBe(
        'Call letter has already been sent to the employee',
      );
    });

    it('should return 400 if call letter has already been rejected', async () => {
      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = '1234567890';
      submissionPhkAbsen.leaderShortNik = '0987654321';
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;
      submissionPhkAbsen.callStage = SubmissionPhkAbsenStageEnum.STAGE_1;
      submissionPhkAbsen.callStatus =
        SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_REJECTED;
      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);
      const response = await request(app.getHttpServer())
        .patch(`/submission-phk-absen/${savedSubmissionPhkAbsen.id}/send`)
        .set('x-user-id', '0987654321')
        .attach('file', 'test/test.pdf')
        .expect(400);
      expect(response.body.responseDesc).toBe(
        'Call letter has already been rejected',
      );
    });

    it('should return 400 if call letter needs to be approved', async () => {
      const submissionPhkAbsen = new SubmissionPhkAbsen();
      submissionPhkAbsen.shortNik = employees[0].short_nik;
      submissionPhkAbsen.leaderShortNik = employees[0].leader_code;
      submissionPhkAbsen.name = 'John Doe';
      submissionPhkAbsen.email = 'eYHt6@example.com';
      submissionPhkAbsen.absentCount = 5;
      submissionPhkAbsen.callStage = SubmissionPhkAbsenStageEnum.STAGE_1;
      submissionPhkAbsen.callStatus =
        SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_WAITING_APPROVAL;
      const savedSubmissionPhkAbsen =
        await submissionPhkAbsenRepository.save(submissionPhkAbsen);
      const response = await request(app.getHttpServer())
        .patch(`/submission-phk-absen/${savedSubmissionPhkAbsen.id}/send`)
        .set('x-user-id', employees[0].leader_code)
        .attach('file', 'test/test.pdf')
        .expect(400);
      expect(response.body.responseDesc).toBe(
        'Call letter needs to be approved',
      );
    });
  });
});
