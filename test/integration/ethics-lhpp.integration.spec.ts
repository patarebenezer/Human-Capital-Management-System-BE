import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from 'src/app.module';
import { CaseCategories } from 'src/modules/case-categories/entities/case-categories.entity';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import { HttpExceptionFilter } from 'src/shared/filter/http-exception.filter';
import { EthicsLhppOrderOptions, StatusApproval } from 'src/shared/utils/enum';
import * as request from 'supertest';
import { Repository } from 'typeorm';

describe('EthicsLhppController (Integration)', () => {
  let app: INestApplication;
  let ethicsLhppRepository: Repository<EthicsLhpp>;
  let employeeRepository: Repository<Employee>;
  let caseCategoryRepository: Repository<CaseCategories>;

  const uuid_example = '550e8400-e29b-41d4-a716-446655440000';

  const mockAgataHeaders = {
    'x-user-id': 'test-user-id',
    'x-client-id': 'test-client-id',
    'x-username': 'testuser',
    'x-role': 'admin',
  };

  let createdEthicsLhpp: EthicsLhpp;
  let createdCaseCategory: CaseCategories;
  let createdEmployee: Employee;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('v1');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    ethicsLhppRepository = moduleFixture.get<Repository<EthicsLhpp>>(
      getRepositoryToken(EthicsLhpp),
    );
    employeeRepository = moduleFixture.get<Repository<Employee>>(
      getRepositoryToken(Employee),
    );
    caseCategoryRepository = moduleFixture.get<Repository<CaseCategories>>(
      getRepositoryToken(CaseCategories),
    );
  });

  beforeEach(async () => {
    // Clean database
    await ethicsLhppRepository.delete({});
    await employeeRepository.delete({});
    await caseCategoryRepository.delete({});

    // Create test case category
    createdCaseCategory = await caseCategoryRepository.save({
      name: 'Fraud',
      description: 'Fraud cases',
      is_active: true,
    });

    // Create employees ONLY ONCE each
    await employeeRepository.save({
      name: 'John Doe',
      shortNik: '123456789',
      email: 'john.doe@example.com',
      longNik: '123456789123456789',
      branchCode: 'BR001',
      branchName: 'Branch Test',
      corporateBandCode: 'CB001',
      corporateBandName: 'Corporate Test',
      jobCode: 'JOB001',
      jobName: 'Job Test',
      positionCode: 'POS001',
      positionName: 'Position Test',
      primaryPhone: '08123456789',
      leaderCode: 'LEADER001',
      leaderName: 'Leader Test',
      jobGradeCode: 'JG001',
      jobGradeName: 'Job Grade Test',
      officeTypeCode: 'OT001',
      officeTypeName: 'Office Type Test',
      organizationCode: 'ORG001',
      organizationName: 'Organization Test',
      personGradeCode: 'PG001',
      personGradeName: 'Person Grade Test',
      status: 'ACTIVE',
    });

    await employeeRepository.save({
      name: 'Jane Smith',
      shortNik: '987654321', // ← Berbeda dari John
      email: 'jane.smith@example.com',
      longNik: '987654321987654321',
      branchCode: 'BR002',
      branchName: 'Branch Test 2',
      corporateBandCode: 'CB002',
      corporateBandName: 'Corporate Test 2',
      jobCode: 'JOB002',
      jobName: 'Job Test 2',
      positionCode: 'POS002',
      positionName: 'Position Test 2',
      primaryPhone: '08987654321',
      leaderCode: 'LEADER002',
      leaderName: 'Leader Test 2',
      jobGradeCode: 'JG002',
      jobGradeName: 'Job Grade Test 2',
      officeTypeCode: 'OT002',
      officeTypeName: 'Office Type Test 2',
      organizationCode: 'ORG002',
      organizationName: 'Organization Test 2',
      personGradeCode: 'PG002',
      personGradeName: 'Person Grade Test 2',
      status: 'ACTIVE',
    });

    // Generate unique identifiers for test data
    const timestamp = Date.now();
    const testDtos = [
      {
        lhpp_code: uuid_example,
        lhpp_number: `LHPP-${timestamp}-001`,
        employee_name: 'John Doe',
        short_nik: '123456789',
        examining_work_unit: 'Internal Audit',
        status: StatusApproval.WAITING_APPROVAL,
        case_category_id: createdCaseCategory.id,
        created_by: 'test-user',
        created_date: '2024-01-01T00:00:00.000Z',
        updated_by: 'test-user',
        updated_date: '2024-01-01T00:00:00.000Z',
        version: '1.0',
        notes: 'Test notes',
        impact: 'Test impact',
        examination_basis: 'Test basis',
        non_material_loss: 'Test loss',
        potential_material_loss: 100000,
        actual_material_loss: 50000,
        conclusion: 'Test conclusion',
        audit_activity_code: uuid_example,
        master_case_code: `MC-${timestamp}-001`,
        internal_control_chronology: 'Test chronology',
        violation_chronology: 'Test violation',
        audit_procedures: 'Test procedures',
        modus_operandi: 'Test modus',
        motive: 'Test motive',
        lhpp_letter_number: `LETTER-${timestamp}-001`,
        root_cause: 'Test root cause',
        audit_end_date: '2024-01-01T00:00:00.000Z',
        incident_end_date: '2024-01-01T00:00:00.000Z',
        audit_start_date: '2024-01-01T00:00:00.000Z',
        incident_start_date: '2024-01-01T00:00:00.000Z',
        settlement_efforts: 'Test efforts',
        signature_letter_lhpp_code: uuid_example,
        lhpp_letter_date: '2024-01-01T00:00:00.000Z',
        lhppi_impact: 'Test impact',
        lhppi_chronology: 'Test chronology',
        lhppi_root_cause: 'Test root cause',
        lhppi_recommendations: 'Test recommendations',
        lhppi_letter_number: `LHPPI-${timestamp}-001`,
        quality_review_notes: 'Test quality',
        technical_review_notes: 'Test technical',
        filename_detail_loss_pdf: 'test.pdf',
        filename_detail_loss_spreadsheet: 'test.xlsx',
      },
      {
        lhpp_code: uuid_example,
        lhpp_number: `LHPP-${timestamp}-002`,
        employee_name: 'Jane Smith',
        short_nik: '987654321',
        examining_work_unit: 'Risk Management',
        status: StatusApproval.APPROVED,
        case_category_id: createdCaseCategory.id,
        created_by: 'test-user',
        created_date: '2024-01-01T00:00:00.000Z',
        updated_by: 'test-user',
        updated_date: '2024-01-01T00:00:00.000Z',
        version: '1.0',
        notes: 'Test notes',
        impact: 'Test impact',
        examination_basis: 'Test basis',
        non_material_loss: 'Test loss',
        potential_material_loss: 100000,
        actual_material_loss: 50000,
        conclusion: 'Test conclusion',
        audit_activity_code: uuid_example,
        master_case_code: `MC-${timestamp}-002`,
        internal_control_chronology: 'Test chronology',
        violation_chronology: 'Test violation',
        audit_procedures: 'Test procedures',
        modus_operandi: 'Test modus',
        motive: 'Test motive',
        lhpp_letter_number: `LETTER-${timestamp}-002`,
        root_cause: 'Test root cause',
        audit_end_date: '2024-01-01T00:00:00.000Z',
        incident_end_date: '2024-01-01T00:00:00.000Z',
        audit_start_date: '2024-01-01T00:00:00.000Z',
        incident_start_date: '2024-01-01T00:00:00.000Z',
        settlement_efforts: 'Test efforts',
        signature_letter_lhpp_code: uuid_example,
        lhpp_letter_date: '2024-01-01T00:00:00.000Z',
        lhppi_impact: 'Test impact',
        lhppi_chronology: 'Test chronology',
        lhppi_root_cause: 'Test root cause',
        lhppi_recommendations: 'Test recommendations',
        lhppi_letter_number: `LHPPI-${timestamp}-002`,
        quality_review_notes: 'Test quality',
        technical_review_notes: 'Test technical',
        filename_detail_loss_pdf: 'test.pdf',
        filename_detail_loss_spreadsheet: 'test.xlsx',
      },
    ];

    // Create entities using HTTP API
    for (const dto of testDtos) {
      const response = await request(app.getHttpServer())
        .post('/v1/ethics-lhpp')
        .set(mockAgataHeaders)
        .send(dto);

      // Debug: Log response jika error
      if (response.status !== 201) {
        console.log('Error creating EthicsLhpp:');
        console.log('Status:', response.status);
        console.log('Body:', JSON.stringify(response.body, null, 2));
        console.log('DTO:', JSON.stringify(dto, null, 2));
      }

      expect(response.status).toBe(201);
    }
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /ethics-lhpp', () => {
    it('should create ethics LHPP successfully', async () => {
      const createDto = {
        lhpp_code: '550e8400-e29b-41d4-a716-446655440000',
        lhpp_number: 'LHPP-001',
        employee_name: 'John Doe',
        short_nik: '123456789',
        examining_work_unit: 'Internal Audit',
        status: StatusApproval.WAITING_APPROVAL,
        created_by: 'test-user',
        created_date: '2024-01-01T00:00:00.000Z',
        updated_by: 'test-user',
        updated_date: '2024-01-01T00:00:00.000Z',
        version: '1.0',
        case_category_id: createdCaseCategory.id,
        notes: 'Initial notes',
        impact: 'High impact',
        examination_basis: 'Regular audit',
        non_material_loss: 'Reputation damage',
        potential_material_loss: 100000,
        actual_material_loss: 50000,
        conclusion: 'Investigation needed',
        audit_activity_code: '550e8400-e29b-41d4-a716-446655440001',
        master_case_code: 'MC-001',
        internal_control_chronology: 'Control failure detected',
        violation_chronology: 'Policy violation occurred',
        audit_procedures: 'Standard procedures',
        modus_operandi: 'Manipulation of records',
        motive: 'Financial gain',
        lhpp_letter_number: 'LETTER-001',
        root_cause: 'Weak controls',
        audit_end_date: '2024-01-01T00:00:00.000Z',
        incident_end_date: '2024-01-01T00:00:00.000Z',
        audit_start_date: '2024-01-01T00:00:00.000Z',
        incident_start_date: '2024-01-01T00:00:00.000Z',
        settlement_efforts: 'Recovery attempts',
        signature_letter_lhpp_code: '550e8400-e29b-41d4-a716-446655440002',
        lhpp_letter_date: '2024-01-01T00:00:00.000Z',
        lhppi_impact: 'Operational impact',
        lhppi_chronology: 'Timeline of events',
        lhppi_root_cause: 'System weakness',
        lhppi_recommendations: 'Improve controls',
        lhppi_letter_number: 'LHPPI-001',
        quality_review_notes: 'Quality approved',
        technical_review_notes: 'Technical approved',
        filename_detail_loss_pdf: 'loss_details.pdf',
        filename_detail_loss_spreadsheet: 'loss_details.xlsx',
      };

      const response = await request(app.getHttpServer())
        .post('/v1/ethics-lhpp')
        .set(mockAgataHeaders)
        .send(createDto);

      expect(response.status).toBe(201);
    });

    it('should fail with invalid status value', async () => {
      const invalidDto = {
        lhpp_code: '550e8400-e29b-41d4-a716-446655440000',
        lhpp_number: 'LHPP-001',
        employee_name: 'John Doe',
        short_nik: '123456789',
        examining_work_unit: 'Internal Audit',
        status: 'INVALID_STATUS', // Invalid status
        created_by: 'test-user',
        created_date: '2024-01-01T00:00:00.000Z',
        updated_by: 'test-user',
        updated_date: '2024-01-01T00:00:00.000Z',
        version: '1.0',
        case_category_id: createdCaseCategory.id,
        notes: 'Test notes',
        impact: 'Test impact',
        examination_basis: 'Test basis',
        non_material_loss: 'Test loss',
        potential_material_loss: 100000,
        actual_material_loss: 50000,
        conclusion: 'Test conclusion',
        audit_activity_code: '550e8400-e29b-41d4-a716-446655440001',
        master_case_code: 'MC-001',
        internal_control_chronology: 'Test',
        violation_chronology: 'Test',
        audit_procedures: 'Test',
        modus_operandi: 'Test',
        motive: 'Test',
        lhpp_letter_number: 'LETTER-001',
        root_cause: 'Test',
        audit_end_date: '2024-01-01T00:00:00.000Z',
        incident_end_date: '2024-01-01T00:00:00.000Z',
        audit_start_date: '2024-01-01T00:00:00.000Z',
        incident_start_date: '2024-01-01T00:00:00.000Z',
        settlement_efforts: 'Test',
        signature_letter_lhpp_code: '550e8400-e29b-41d4-a716-446655440002',
        lhpp_letter_date: '2024-01-01T00:00:00.000Z',
        lhppi_impact: 'Test',
        lhppi_chronology: 'Test',
        lhppi_root_cause: 'Test',
        lhppi_recommendations: 'Test',
        lhppi_letter_number: 'LHPPI-001',
        quality_review_notes: 'Test',
        technical_review_notes: 'Test',
        filename_detail_loss_pdf: 'test.pdf',
        filename_detail_loss_spreadsheet: 'test.xlsx',
      };

      const response = await request(app.getHttpServer())
        .post('/v1/ethics-lhpp')
        .set(mockAgataHeaders)
        .send(invalidDto)
        .expect(400);

      const errorMessage = Array.isArray(response.body.message)
        ? response.body.message[0]
        : response.body.message;

      expect(errorMessage).toContain(
        'status must be one of the following values',
      );
    });

    it('should create with all valid status values', async () => {
      const statusValues = [
        StatusApproval.WAITING_APPROVAL,
        StatusApproval.APPROVED,
        StatusApproval.REJECTED,
      ];

      for (const [index, status] of statusValues.entries()) {
        const createDto = {
          lhpp_code: `550e8400-e29b-41d4-a716-44665544000${index}`,
          lhpp_number: `LHPP-00${index + 1}`,
          employee_name: 'John Doe',
          short_nik: '123456789',
          examining_work_unit: 'Internal Audit',
          status: status,
          created_by: 'test-user',
          created_date: '2024-01-01T00:00:00.000Z',
          updated_by: 'test-user',
          updated_date: '2024-01-01T00:00:00.000Z',
          version: '1.0',
          case_category_id: createdCaseCategory.id,
          notes: 'Initial notes',
          impact: 'High impact',
          examination_basis: 'Regular audit',
          non_material_loss: 'Reputation damage',
          potential_material_loss: 100000,
          actual_material_loss: 50000,
          conclusion: 'Investigation needed',
          audit_activity_code: '550e8400-e29b-41d4-a716-446655440001',
          master_case_code: 'MC-001',
          internal_control_chronology: 'Control failure detected',
          violation_chronology: 'Policy violation occurred',
          audit_procedures: 'Standard procedures',
          modus_operandi: 'Manipulation of records',
          motive: 'Financial gain',
          lhpp_letter_number: 'LETTER-001',
          root_cause: 'Weak controls',
          audit_end_date: '2024-01-01T00:00:00.000Z',
          incident_end_date: '2024-01-01T00:00:00.000Z',
          audit_start_date: '2024-01-01T00:00:00.000Z',
          incident_start_date: '2024-01-01T00:00:00.000Z',
          settlement_efforts: 'Recovery attempts',
          signature_letter_lhpp_code: '550e8400-e29b-41d4-a716-446655440002',
          lhpp_letter_date: '2024-01-01T00:00:00.000Z',
          lhppi_impact: 'Operational impact',
          lhppi_chronology: 'Timeline of events',
          lhppi_root_cause: 'System weakness',
          lhppi_recommendations: 'Improve controls',
          lhppi_letter_number: 'LHPPI-001',
          quality_review_notes: 'Quality approved',
          technical_review_notes: 'Technical approved',
          filename_detail_loss_pdf: 'loss_details.pdf',
          filename_detail_loss_spreadsheet: 'loss_details.xlsx',
        };

        const response = await request(app.getHttpServer())
          .post('/v1/ethics-lhpp')
          .set(mockAgataHeaders)
          .send(createDto)
          .expect(201);

        const responseData = response.body.data ?? response.body;
        expect(responseData.status).toBe(status);
      }
    });

    it('should fail with invalid UUID for case_category', async () => {
      const invalidDto = {
        lhpp_code: '550e8400-e29b-41d4-a716-446655440000',
        lhpp_number: 'LHPP-001',
        employee_name: 'John Doe',
        short_nik: '123456789',
        examining_work_unit: 'Internal Audit',
        status: StatusApproval.WAITING_APPROVAL,
        created_by: 'test-user',
        created_date: new Date().toISOString(),
        updated_by: 'test-user',
        updated_date: new Date().toISOString(),
        version: '1.0',
        case_category_id: 'invalid-uuid', // Invalid UUID
        notes: 'Test notes',
        impact: 'Test impact',
        examination_basis: 'Test basis',
        non_material_loss: 'Test loss',
        potential_material_loss: 100000,
        actual_material_loss: 50000,
        conclusion: 'Test conclusion',
        audit_activity_code: '550e8400-e29b-41d4-a716-446655440001',
        master_case_code: 'MC-001',
        internal_control_chronology: 'Test',
        violation_chronology: 'Test',
        audit_procedures: 'Test',
        modus_operandi: 'Test',
        motive: 'Test',
        lhpp_letter_number: 'LETTER-001',
        root_cause: 'Test',
        audit_end_date: new Date().toISOString(),
        incident_end_date: new Date().toISOString(),
        audit_start_date: new Date().toISOString(),
        incident_start_date: new Date().toISOString(),
        settlement_efforts: 'Test',
        signature_letter_lhpp_code: '550e8400-e29b-41d4-a716-446655440002',
        lhpp_letter_date: new Date().toISOString(),
        lhppi_impact: 'Test',
        lhppi_chronology: 'Test',
        lhppi_root_cause: 'Test',
        lhppi_recommendations: 'Test',
        lhppi_letter_number: 'LHPPI-001',
        quality_review_notes: 'Test',
        technical_review_notes: 'Test',
        filename_detail_loss_pdf: 'test.pdf',
        filename_detail_loss_spreadsheet: 'test.xlsx',
      };

      await request(app.getHttpServer())
        .post('/v1/ethics-lhpp')
        .set(mockAgataHeaders)
        .send(invalidDto)
        .expect(400);
    });

    it('should fail with missing required fields', async () => {
      const incompleteDto = {
        lhpp_number: 'LHPP-001',
      };

      await request(app.getHttpServer())
        .post('/v1/ethics-lhpp')
        .set(mockAgataHeaders)
        .send(incompleteDto)
        .expect(400);
    });
  });

  describe('GET /ethics-lhpp', () => {
    it('should return paginated ethics LHPP list', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/ethics-lhpp?page=1&limit=10')
        .set(mockAgataHeaders)
        .expect(200);

      // Fix: Use correct structure with 'items' and 'meta'
      expect(response.body).toHaveProperty('items');
      expect(Array.isArray(response.body.items)).toBe(true);
      expect(response.body).toHaveProperty('meta');
      expect(response.body.meta).toHaveProperty('totalItems');
      expect(response.body.meta).toHaveProperty('currentPage', 1);
      expect(response.body.meta).toHaveProperty('itemsPerPage', 10);
      expect(response.body.meta).toHaveProperty('totalPages');
    });

    it('should filter by lhpp_number', async () => {
      // First, get all records to see what lhpp_numbers exist
      const allRecordsResponse = await request(app.getHttpServer())
        .get('/v1/ethics-lhpp?page=1&limit=10')
        .set(mockAgataHeaders)
        .expect(200);

      // Get the first record's lhpp_number to use for filtering
      const firstRecordLhppNumber =
        allRecordsResponse.body.items[0]?.lhpp_number;

      // Now filter by the actual lhpp_number that exists
      const response = await request(app.getHttpServer())
        .get(
          `/v1/ethics-lhpp?lhpp_number=${encodeURIComponent(firstRecordLhppNumber)}&page=1&limit=10`,
        )
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.items[0].lhpp_number).toBe(firstRecordLhppNumber);
    });

    it('should filter by employee_name from ethicsLhpp table', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/ethics-lhpp?employee_name=John&page=1&limit=10')
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items.length).toBeGreaterThan(0);
      expect(response.body.items[0].employee_name).toContain('John');
    });

    it('should filter by short_nik from ethicsLhpp table', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/ethics-lhpp?short_nik=123456789&page=1&limit=10')
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items.length).toBeGreaterThan(0);
      expect(response.body.items[0].short_nik).toBe('123456789');
    });

    it('should filter by examining_work_unit', async () => {
      const response = await request(app.getHttpServer())
        .get(
          '/v1/ethics-lhpp?examining_work_unit=Internal Audit&page=1&limit=10',
        )
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items.length).toBeGreaterThan(0);
      expect(response.body.items[0].examining_work_unit).toBe('Internal Audit');
    });

    it('should filter by status', async () => {
      const response = await request(app.getHttpServer())
        .get(
          `/v1/ethics-lhpp?status=${encodeURIComponent(StatusApproval.WAITING_APPROVAL)}&page=1&limit=10`,
        )
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items.length).toBeGreaterThan(0);
      expect(response.body.items[0].status).toBe(
        StatusApproval.WAITING_APPROVAL,
      );
    });

    it('should filter by case_category_id', async () => {
      const response = await request(app.getHttpServer())
        .get(
          `/v1/ethics-lhpp?case_category_id=${createdCaseCategory.id}&page=1&limit=10`,
        )
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items.length).toBeGreaterThan(0);
      expect(response.body.items[0].case_category.id).toBe(
        createdCaseCategory.id,
      );
    });

    it('should sort by lhpp_number ASC using enum', async () => {
      // Gunakan enum name, bukan value
      const response = await request(app.getHttpServer())
        .get(
          `/v1/ethics-lhpp?sort=${EthicsLhppOrderOptions.LHPP_NUMBER}&page=1&limit=10`,
        )
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items.length).toBeGreaterThan(1);
      const items = response.body.items;

      // Check all items are sorted
      for (let i = 0; i < items.length - 1; i++) {
        expect(items[i].lhpp_number <= items[i + 1].lhpp_number).toBe(true);
      }
    });

    it('should sort by lhpp_number DESC using enum', async () => {
      const response = await request(app.getHttpServer())
        .get(
          `/v1/ethics-lhpp?sort=${EthicsLhppOrderOptions.LHPP_NUMBER}&page=1&limit=10`,
        )
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items.length).toBeGreaterThan(1);
      const firstItem = response.body.items[0];
      const secondItem = response.body.items[1];
      expect(firstItem.lhpp_number >= secondItem.lhpp_number).toBe(true);
    });

    it('should sort by employee_name ASC using enum', async () => {
      const response = await request(app.getHttpServer())
        .get(
          `/v1/ethics-lhpp?sort=${EthicsLhppOrderOptions.EMPLOYEE_NAME}&page=1&limit=10`,
        )
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items.length).toBeGreaterThan(1);
      const firstItem = response.body.items[0];
      const secondItem = response.body.items[1];
      expect(firstItem.employee_name <= secondItem.employee_name).toBe(true);
    });

    it('should handle pagination correctly', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/ethics-lhpp?page=1&limit=1')
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items).toHaveLength(1);
      expect(response.body.meta.totalItems).toBe(2);
      expect(response.body.meta.totalPages).toBe(2);
    });

    it('should return empty array when no data matches filter', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/ethics-lhpp?lhpp_number=NONEXISTENT&page=1&limit=10')
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.items).toHaveLength(0);
      expect(response.body.meta.totalItems).toBe(0);
    });

    it('should return correct response structure with relations', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/ethics-lhpp?page=1&limit=10')
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(Array.isArray(response.body.items)).toBe(true);

      if (response.body.items.length > 0) {
        const firstItem = response.body.items[0];
        expect(firstItem).toHaveProperty('id');
        expect(firstItem).toHaveProperty('lhpp_number');
        expect(firstItem).toHaveProperty('employee_name');
        expect(firstItem).toHaveProperty('short_nik');
        expect(firstItem).toHaveProperty('case_category');
        expect(firstItem.case_category).toHaveProperty('id');
        expect(firstItem.case_category).toHaveProperty('name');

        // Check if employees relation is loaded
        expect(firstItem).toHaveProperty('employees');
        expect(Array.isArray(firstItem.employees)).toBe(true);
      }
    });

    it('should handle multiple filters combined', async () => {
      const response = await request(app.getHttpServer())
        .get(
          '/v1/ethics-lhpp?employee_name=John&status=WAITING_APPROVAL&page=1&limit=10',
        )
        .set(mockAgataHeaders)
        .expect(200);

      response.body.items.forEach((item) => {
        expect(item.employee_name).toContain('John');
        expect(item.status).toBe(StatusApproval.WAITING_APPROVAL);
      });
    });
  });

  describe('GET /ethics-lhpp/dashboard/count-by-case-category', () => {
    it('should return count by case category for dashboard', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/ethics-lhpp/dashboard/count-by-case-category')
        .set(mockAgataHeaders)
        .expect(200);

      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);

      const firstItem = response.body.data[0];
      expect(firstItem).toHaveProperty('case_category_id');
      expect(firstItem).toHaveProperty('case_category_name');
      expect(firstItem).toHaveProperty('count');
      expect(parseInt(firstItem.count)).toBeGreaterThan(0);
    });
  });

  describe('GET /ethics-lhpp/:id', () => {
    it('should return ethics LHPP detail by ID', async () => {
      const response = await request(app.getHttpServer())
        .get(`/v1/ethics-lhpp/${createdEthicsLhpp.id}`)
        .set(mockAgataHeaders)
        .expect(200);

      expect(response.body.data).toHaveProperty('id', createdEthicsLhpp.id);
      expect(response.body.data).toHaveProperty('lhpp_number', 'LHPP-DETAIL');
      expect(response.body.data).toHaveProperty('caseCategory');
      expect(response.body.data.caseCategory).toHaveProperty('name', 'Fraud');
    });

    it('should return 400 for invalid UUID', async () => {
      await request(app.getHttpServer())
        .get('/v1/ethics-lhpp/invalid-uuid')
        .set(mockAgataHeaders)
        .expect(400);
    });

    it('should return 404 for non-existent ID', async () => {
      const nonExistentId = '550e8400-e29b-41d4-a716-446655440999';

      await request(app.getHttpServer())
        .get(`/v1/ethics-lhpp/${nonExistentId}`)
        .set(mockAgataHeaders)
        .expect(404);
    });
  });

  describe('PATCH /ethics-lhpp/:id/status', () => {
    it('should update ethics LHPP status successfully', async () => {
      const updateStatusDto = {
        status: StatusApproval.APPROVED,
        notes: 'Approved after review',
      };

      const response = await request(app.getHttpServer())
        .patch(`/v1/ethics-lhpp/${createdEthicsLhpp.id}/status`)
        .set(mockAgataHeaders)
        .send(updateStatusDto)
        .expect(200);

      expect(response.body.message).toBe('success update');

      // Verify the update in database
      const updatedRecord = await ethicsLhppRepository.findOne({
        where: { id: createdEthicsLhpp.id },
      });

      expect(updatedRecord.status).toBe(StatusApproval.APPROVED);
      expect(updatedRecord.notes).toBe('Approved after review');
      expect(updatedRecord.updated_by).toBe('test-user-id');
    });

    it('should fail with invalid status enum', async () => {
      const invalidStatusDto = {
        status: 'INVALID_STATUS',
        notes: 'Invalid status test',
      };

      await request(app.getHttpServer())
        .patch(`/v1/ethics-lhpp/${createdEthicsLhpp.id}/status`)
        .set(mockAgataHeaders)
        .send(invalidStatusDto)
        .expect(400);
    });

    it('should fail with missing required fields', async () => {
      const incompleteDto = {
        status: StatusApproval.APPROVED,
        // missing notes
      };

      await request(app.getHttpServer())
        .patch(`/v1/ethics-lhpp/${createdEthicsLhpp.id}/status`)
        .set(mockAgataHeaders)
        .send(incompleteDto)
        .expect(400);
    });

    it('should fail with invalid UUID', async () => {
      const updateStatusDto = {
        status: StatusApproval.APPROVED,
        notes: 'Test notes',
      };

      await request(app.getHttpServer())
        .patch('/v1/ethics-lhpp/invalid-uuid/status')
        .set(mockAgataHeaders)
        .send(updateStatusDto)
        .expect(400);
    });

    it('should fail with non-existent ID', async () => {
      const nonExistentId = '550e8400-e29b-41d4-a716-446655440999';
      const updateStatusDto = {
        status: StatusApproval.APPROVED,
        notes: 'Test notes',
      };

      await request(app.getHttpServer())
        .patch(`/v1/ethics-lhpp/${nonExistentId}/status`)
        .set(mockAgataHeaders)
        .send(updateStatusDto)
        .expect(404);
    });
  });
});
