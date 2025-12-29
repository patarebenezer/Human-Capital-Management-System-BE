import { HttpService } from '@nestjs/axios';
import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { of, throwError } from 'rxjs';
import { Employee } from '../employee/entities/employee.entity';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { OffboardingTaskReturnAssets } from '../offboarding-task-return-assets/entities/offboarding-task-return-assets.entity';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import { ReturnAssetsService } from './return-assets.service';

const mockEmployeeRepository = {
  findOne: jest.fn(),
};
const mockSubmissionPhkRepository = {
  findOne: jest.fn(),
};
const mockOffboardingTaskReturnAssetsRepository = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
};
const mockHttpService = {
  post: jest.fn(),
  get: jest.fn(),
};
const mockHcEmployeeService = {
  getEmployeeByNik: jest.fn(),
};

const agataMock = {
  clientId: 'clientId',
  userId: 'userId',
  reqId: 'reqId',
};

describe('ReturnAssetsService', () => {
  let service: ReturnAssetsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReturnAssetsService,
        { provide: HttpService, useValue: mockHttpService },
        {
          provide: getRepositoryToken(Employee),
          useValue: mockEmployeeRepository,
        },
        {
          provide: getRepositoryToken(SubmissionPhk),
          useValue: mockSubmissionPhkRepository,
        },
        {
          provide: getRepositoryToken(OffboardingTaskReturnAssets),
          useValue: mockOffboardingTaskReturnAssetsRepository,
        },
        { provide: HcEmployeeService, useValue: mockHcEmployeeService },
      ],
    }).compile();

    service = module.get<ReturnAssetsService>(ReturnAssetsService);
  });

  describe('findAll', () => {
    it('should throw BadRequestException if employee not found', async () => {
      mockSubmissionPhkRepository.findOne.mockResolvedValueOnce({
        employee: null,
        short_nik: '123',
      });
      await expect(
        service.findAll({ submission_phk_id: '1' }, agataMock),
      ).rejects.toThrow(BadRequestException);
    });

    it('should fetch assets and save/update tasks', async () => {
      const submissionPhk = {
        id: '1',
        short_nik: '123',
        start_date: '2023-01-01',
        skPhkFile: null,
        employee: {
          short_nik: '123',
          long_nik: '456',
          name: 'John Doe',
          person_grade_name: 'PG',
          job_grade_code: 'JGC',
          job_grade_name: 'JGN',
          working_periode: 2,
          branch_code: 'BC',
          branch_name: 'BN',
          organization_code: 'OC',
          organization_name: 'ON',
          position_code: 'PC',
          position_name: 'PN',
          status: 'ACTIVE',
        },
      };
      mockSubmissionPhkRepository.findOne.mockResolvedValueOnce(submissionPhk);

      const dearisAssets = {
        nik: '123',
        email: 'john@example.com',
        branchCode: 'BC',
        organization: 'ON',
        position: 'PN',
        inventories: [
          {
            serialNumber: 'SN1',
            model: 'Laptop',
            AssetType: 'IT',
            returnedDate: '2023-01-02',
            status: 'RETURNED',
            specification: 'Spec',
          },
        ],
      };
      mockHttpService.post.mockReturnValueOnce(
        of({ data: { data: dearisAssets } }),
      );
      mockOffboardingTaskReturnAssetsRepository.findOne.mockResolvedValueOnce(
        null,
      );
      mockOffboardingTaskReturnAssetsRepository.create.mockReturnValueOnce({
        id: 1,
      });
      mockOffboardingTaskReturnAssetsRepository.save.mockResolvedValueOnce({});

      const result = await service.findAll(
        { submission_phk_id: '1' },
        agataMock,
      );

      expect(result.nik).toBe('123');
      expect(result.inventories.length).toBe(1);
      expect(mockOffboardingTaskReturnAssetsRepository.save).toHaveBeenCalled();
    });

    it('should update task if existingTask found', async () => {
      const submissionPhk = {
        id: '1',
        short_nik: '123',
        start_date: '2023-01-01',
        skPhkFile: null,
        employee: {
          short_nik: '123',
          long_nik: '456',
          name: 'John Doe',
          person_grade_name: 'PG',
          job_grade_code: 'JGC',
          job_grade_name: 'JGN',
          working_periode: 2,
          branch_code: 'BC',
          branch_name: 'BN',
          organization_code: 'OC',
          organization_name: 'ON',
          position_code: 'PC',
          position_name: 'PN',
          status: 'ACTIVE',
        },
      };
      mockSubmissionPhkRepository.findOne.mockResolvedValueOnce(submissionPhk);

      const dearisAssets = {
        nik: '123',
        email: 'john@example.com',
        branchCode: 'BC',
        organization: 'ON',
        position: 'PN',
        inventories: [
          {
            serialNumber: 'SN1',
            model: 'Laptop',
            AssetType: 'IT',
            returnedDate: '2023-01-02',
            status: 'RETURNED',
            specification: 'Spec',
          },
        ],
      };
      mockHttpService.post.mockReturnValueOnce(
        of({ data: { data: dearisAssets } }),
      );
      mockOffboardingTaskReturnAssetsRepository.findOne.mockResolvedValueOnce({
        id: 2,
      });
      mockOffboardingTaskReturnAssetsRepository.create.mockReturnValueOnce({
        id: 1,
      });
      mockOffboardingTaskReturnAssetsRepository.update.mockResolvedValueOnce(
        {},
      );

      const result = await service.findAll(
        { submission_phk_id: '1' },
        agataMock,
      );

      expect(result.nik).toBe('123');
      expect(
        mockOffboardingTaskReturnAssetsRepository.update,
      ).toHaveBeenCalled();
    });

    it('should handle httpService.post error', async () => {
      const submissionPhk = {
        id: '1',
        short_nik: '123',
        start_date: '2023-01-01',
        skPhkFile: null,
        employee: {
          short_nik: '123',
          long_nik: '456',
          name: 'John Doe',
          person_grade_name: 'PG',
          job_grade_code: 'JGC',
          job_grade_name: 'JGN',
          working_periode: 2,
          branch_code: 'BC',
          branch_name: 'BN',
          organization_code: 'OC',
          organization_name: 'ON',
          position_code: 'PC',
          position_name: 'PN',
          status: 'ACTIVE',
        },
      };
      mockSubmissionPhkRepository.findOne.mockResolvedValueOnce(submissionPhk);
      mockHttpService.post.mockReturnValueOnce(
        throwError(() => new BadRequestException('error')),
      );
      await expect(
        service.findAll({ submission_phk_id: '1' }, agataMock),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findIntern', () => {
    it('should return inventories for intern', async () => {
      const submissionPhk = { id: '1', short_nik: '123' };
      mockSubmissionPhkRepository.findOne.mockResolvedValueOnce(submissionPhk);
      mockHcEmployeeService.getEmployeeByNik.mockResolvedValueOnce({
        status: 'ACTIVE',
        branch_code: 'BC',
      });
      mockHttpService.post.mockReturnValueOnce(
        of({ data: { data: { inventories: [{ serialNumber: 'SN1' }] } } }),
      );

      const result = await service.findIntern('1', agataMock);
      expect(result.submission_phk_id).toBe('1');
      expect(result.inventories.length).toBe(1);
    });

    it('should handle httpService.post error', async () => {
      const submissionPhk = { id: '1', short_nik: '123' };
      mockSubmissionPhkRepository.findOne.mockResolvedValueOnce(submissionPhk);
      mockHcEmployeeService.getEmployeeByNik.mockResolvedValueOnce({
        status: 'ACTIVE',
        branch_code: 'BC',
      });
      mockHttpService.post.mockReturnValueOnce(
        throwError(() => new BadRequestException('error')),
      );
      await expect(service.findIntern('1', agataMock)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findBySerialNumber', () => {
    it('should return asset detail', async () => {
      mockHttpService.get.mockReturnValueOnce(
        of({ data: { data: { serialNumber: 'SN1' } } }),
      );
      const result = await service.findBySerialNumber('SN1', agataMock);
      expect(result.serialNumber).toBe('SN1');
    });

    it('should handle httpService.get error', async () => {
      mockHttpService.get.mockReturnValueOnce(
        throwError(() => new BadRequestException('error')),
      );
      await expect(
        service.findBySerialNumber('SN1', agataMock),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
