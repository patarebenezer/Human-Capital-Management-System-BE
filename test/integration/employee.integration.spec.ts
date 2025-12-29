import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from 'src/app.module';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { HcEmployeeDto } from 'src/modules/hc-employee/dto/hc-employee';
import { HcEmployeeService } from 'src/modules/hc-employee/hc-employee.service';
import { HttpExceptionFilter } from 'src/shared/filter/http-exception.filter';
import * as request from 'supertest';
import { Repository } from 'typeorm';

describe('EmployeeController', () => {
  let app: INestApplication;
  let employeeRepository: Repository<Employee>;
  let hcEmployeeService: HcEmployeeService;
  let employees: HcEmployeeDto[];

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

    employeeRepository = app.get<Repository<Employee>>(
      getRepositoryToken(Employee),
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
  });

  beforeEach(async () => {
    await employeeRepository.delete({});
  });

  afterAll(async () => {
    await app.close();
  });

  it('should be defined', () => {
    expect(app).toBeDefined();
  });

  describe('GET /employee/:nik', () => {
    it('should return employee data by shortNik', async () => {
      const employee = await employeeRepository.save({
        short_nik: employees[0].short_nik,
        name: 'John Doe',
        email: 'FV2h2@example.com',
      });

      await request(app.getHttpServer())
        .get(`/employee/${employee.short_nik}`)
        .expect(200);

      const employeeDb = await employeeRepository.findOne({
        where: { short_nik: employee.short_nik },
      });

      expect(employeeDb).toBeDefined();
      expect(employeeDb?.short_nik).toBe(employees[0].short_nik);
      expect(employeeDb?.name).toBe(employees[0].name);
      expect(employeeDb?.email).toBe(employees[0].email);
    });
  });
});
