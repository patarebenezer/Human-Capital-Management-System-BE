import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from 'src/app.module';
import { CreateEmployeeAbsenDto } from 'src/modules/employee-absen/dto/create-employee-absen.dto';
import { EmployeeAbsen } from 'src/modules/employee-absen/entities/employee-absen.entity';
import { HttpExceptionFilter } from 'src/shared/filter/http-exception.filter';
import * as request from 'supertest';
import { Repository } from 'typeorm';

describe('EmployeeAbsenController', () => {
  let app: INestApplication;
  let employeeAbsenRepository: Repository<EmployeeAbsen>;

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

    employeeAbsenRepository = app.get<Repository<EmployeeAbsen>>(
      getRepositoryToken(EmployeeAbsen),
    );
  });

  beforeEach(async () => {
    await employeeAbsenRepository.delete({});
  });

  afterAll(async () => {
    await app.close();
  });

  it('should be defined', () => {
    expect(app).toBeDefined();
  });

  describe('POST /employee-absen', () => {
    it('should create temp absensi', async () => {
      const dto: CreateEmployeeAbsenDto[] = [
        {
          shortNik: '123456',
          longNik: '123456789012345678',
          email: '123456@example.com',
          name: 'Emp 1',
          totalAbsen: 0,
          leaderNik: '098765',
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
        },
        {
          shortNik: '11111',
          longNik: '111111111111111111',
          email: '11111@example.com',
          name: 'Emp 2',
          totalAbsen: 5,
          leaderNik: '098765',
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
        },
        {
          shortNik: '222222',
          longNik: '2222222222222222222',
          email: '22222@example.com',
          name: 'Emp 3',
          totalAbsen: 10,
          leaderNik: '098765',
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
        },
      ];

      await request(app.getHttpServer())
        .post('/employee-absen')
        .send(dto)
        .expect(201);

      const employeeAbsenDb = await employeeAbsenRepository.find();

      expect(employeeAbsenDb.length).toBe(3);
      expect(employeeAbsenDb[0].shortNik).toBe(dto[0].shortNik);
      expect(employeeAbsenDb[0].longNik).toBe(dto[0].longNik);
      expect(employeeAbsenDb[0].email).toBe(dto[0].email);
      expect(employeeAbsenDb[0].totalAbsen).toBe(dto[0].totalAbsen);
      expect(employeeAbsenDb[0].isSync).toBe(false);

      expect(employeeAbsenDb[1].shortNik).toBe(dto[1].shortNik);
      expect(employeeAbsenDb[1].longNik).toBe(dto[1].longNik);
      expect(employeeAbsenDb[1].email).toBe(dto[1].email);
      expect(employeeAbsenDb[1].totalAbsen).toBe(dto[1].totalAbsen);
      expect(employeeAbsenDb[1].isSync).toBe(false);

      expect(employeeAbsenDb[2].shortNik).toBe(dto[2].shortNik);
      expect(employeeAbsenDb[2].longNik).toBe(dto[2].longNik);
      expect(employeeAbsenDb[2].email).toBe(dto[2].email);
      expect(employeeAbsenDb[2].totalAbsen).toBe(dto[2].totalAbsen);
      expect(employeeAbsenDb[2].isSync).toBe(false);
    });
  });
});
