import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MinioServiceToken } from 'src/shared/services/minio/minio.interface';
import { ErrorException } from 'src/shared/utils/custom.exceptions';
import {
  DraftStatus,
  PhkTypeCodeEnum,
  SubmissionPhkStatus,
} from 'src/shared/utils/enum';
import { ApprovalSubmissionPhkService } from '../approval-submission-phk/approval-submission-phk.service';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { OffBoardingQuestion } from '../offboarding-question/entities/offboarding-question.entity';
import { OffboardingSubmissionInterviewDetail } from '../offboarding-submission-interview-detail/entities/offboarding-submission-interview-detail.entity';
import { OffboardingSubmissionInterviewEssayService } from '../offboarding-submission-interview-essay/offboarding-submission-interview-essay.service';
import { OffboardingSubmissionInterview } from '../offboarding-submission-interview/entities/offboarding-submission-interview.entity';
import { OffboardingSubmissionInterviewService } from '../offboarding-submission-interview/offboarding-submission-interview.service';
import { SubmissionPhkResignation } from '../submission-phk-resignation/entities/submission-phk-resignation.entity';
import { SubmissionPhkRetire } from '../submission-phk-retire/entities/submission-phk-retire.entity';
import { SubmissionPhkSick } from '../submission-phk-sick/entities/submission-phk-sick.entity';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import { SubmissionPhkEmployeeService } from './submission-phk-employee.service';

const mockRepo = () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
});
const mockService = () => ({
  create: jest.fn(),
  findBySubmissionPhkId: jest.fn(),
});
const mockEventEmitter = { emit: jest.fn() };
const mockMinioService = { uploadFile: jest.fn() };

describe('SubmissionPhkEmployeeService', () => {
  let service: SubmissionPhkEmployeeService;
  let submissionPhkRepo: ReturnType<typeof mockRepo>;
  let approvalSubmissionPhkService: ReturnType<typeof mockService>;
  let employeeService: ReturnType<typeof mockService>;
  let hcEmployeeService: any;
  let submissionPhkResignationRepository: any;
  let submissionPhkSickRepository: any;
  let submissionPhkRetireRepository: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubmissionPhkEmployeeService,
        { provide: getRepositoryToken(SubmissionPhk), useFactory: mockRepo },
        {
          provide: getRepositoryToken(OffboardingSubmissionInterviewDetail),
          useFactory: mockRepo,
        },
        {
          provide: getRepositoryToken(OffboardingSubmissionInterview),
          useFactory: mockRepo,
        },
        { provide: getRepositoryToken(Employee), useFactory: mockRepo },
        {
          provide: getRepositoryToken(SubmissionPhkResignation),
          useFactory: mockRepo,
        },
        {
          provide: getRepositoryToken(SubmissionPhkSick),
          useFactory: mockRepo,
        },
        {
          provide: getRepositoryToken(OffBoardingQuestion),
          useFactory: mockRepo,
        },
        {
          provide: getRepositoryToken(SubmissionPhkRetire),
          useFactory: mockRepo,
        },
        { provide: ApprovalSubmissionPhkService, useFactory: mockService },
        { provide: EmployeeService, useFactory: mockService },
        {
          provide: HcEmployeeService,
          useValue: {
            getEmployeeByNik: jest.fn(),
            getPositionDefinitifByNik: jest.fn(),
            getLeaderDefinitifByNik: jest.fn(),
          },
        },
        {
          provide: OffboardingSubmissionInterviewEssayService,
          useValue: { create: jest.fn() },
        },
        {
          provide: OffboardingSubmissionInterviewService,
          useValue: { create: jest.fn() },
        },
        { provide: EventEmitter2, useValue: mockEventEmitter },
        { provide: MinioServiceToken, useValue: mockMinioService },
      ],
    }).compile();

    service = module.get<SubmissionPhkEmployeeService>(
      SubmissionPhkEmployeeService,
    );
    submissionPhkRepo = module.get(getRepositoryToken(SubmissionPhk));
    approvalSubmissionPhkService = module.get(ApprovalSubmissionPhkService);
    employeeService = module.get(EmployeeService);
    hcEmployeeService = module.get(HcEmployeeService);
    submissionPhkResignationRepository = module.get(
      getRepositoryToken(SubmissionPhkResignation),
    );
    submissionPhkSickRepository = module.get(
      getRepositoryToken(SubmissionPhkSick),
    );
    submissionPhkRetireRepository = module.get(
      getRepositoryToken(SubmissionPhkRetire),
    );
  });

  describe('getEmployeeByNik', () => {
    it('should throw if leader_code is missing', async () => {
      hcEmployeeService.getEmployeeByNik.mockResolvedValue({
        leader_code: null,
      });
      await expect(service.getEmployeeByNik('123', {} as any)).rejects.toThrow(
        ErrorException,
      );
    });

    it('should return mapped employee data', async () => {
      const employee = { leader_code: 'L1' };
      const position = {};
      const leader = {};
      hcEmployeeService.getEmployeeByNik.mockResolvedValue(employee);
      hcEmployeeService.getPositionDefinitifByNik.mockResolvedValue(position);
      hcEmployeeService.getLeaderDefinitifByNik.mockResolvedValue(leader);
      const presenter = { name: 'Test' };
      jest
        .spyOn(
          require('./presenter/submission-employee-detail.presenter')
            .EmployeeSubmissionPhkDetailPresenter,
          'mapToEmployeeSubmissionPhkDetailPresenter',
        )
        .mockReturnValue(presenter);
      const result = await service.getEmployeeByNik('123', {} as any);
      expect(result).toEqual(presenter);
    });
  });

  describe('createSubmissionPhkEmployee', () => {
    it('should create new submission if not exists', async () => {
      submissionPhkRepo.findOne.mockResolvedValue(null);
      const employeeData = {
        leader_code: 'L1',
        indirect_leader_code: 'L2',
        name: 'Test',
        job_grade_code: 'JG',
        corporate_band_code: 'CB',
        leader: { position_code: 'PC' },
      };
      jest
        .spyOn(service, 'getEmployeeByNik')
        .mockResolvedValue(employeeData as any);
      employeeService.create.mockResolvedValue({});
      submissionPhkRepo.create.mockReturnValue({
        draft_status: DraftStatus.SUBMITTED,
      });
      submissionPhkRepo.save.mockResolvedValue({
        id: 1,
        draft_status: DraftStatus.SUBMITTED,
      });
      approvalSubmissionPhkService.create.mockResolvedValue({});
      const result = await service.createSubmissionPhkEmployee(
        {},
        { short_nik: '123', offboarding_submission_interview: [] } as any,
        {} as any,
      );
      expect(result).toContain('created');
    });

    it('should update submission if draft or rejected', async () => {
      submissionPhkRepo.findOne.mockResolvedValue({
        id: 1,
        draft_status: DraftStatus.DRAFT,
        submissionStatus: SubmissionPhkStatus.SUBMISSION_PHK_DITOLAK,
      });
      approvalSubmissionPhkService.findBySubmissionPhkId.mockResolvedValue([]);
      jest.spyOn(service, 'getEmployeeByNik').mockResolvedValue({
        leader_code: 'L1',
        leader: { position_code: 'PC' },
      } as any);
      submissionPhkRepo.create.mockReturnValue({
        draft_status: DraftStatus.SUBMITTED,
      });
      submissionPhkRepo.save.mockResolvedValue({
        id: 1,
        draft_status: DraftStatus.SUBMITTED,
      });
      jest
        .spyOn(service as any, 'updateSubmissionPhkEmployeeRelation')
        .mockResolvedValue({});
      approvalSubmissionPhkService.create.mockResolvedValue({});
      const result = await service.createSubmissionPhkEmployee(
        {},
        { short_nik: '123', offboarding_submission_interview: [] } as any,
        {} as any,
      );
      expect(result).toContain('updated');
    });

    it('should throw if submission exists and not draft', async () => {
      submissionPhkRepo.findOne.mockResolvedValue({
        id: 1,
        draft_status: DraftStatus.SUBMITTED,
        submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_ATASAN,
      });
      await expect(
        service.createSubmissionPhkEmployee(
          {},
          { short_nik: '123', offboarding_submission_interview: [] } as any,
          {} as any,
        ),
      ).rejects.toThrow(ErrorException);
    });
  });

  describe('saveSubmissionPhkSick', () => {
    it('should upload file if provided', async () => {
      submissionPhkSickRepository.findOne.mockResolvedValue(null);
      mockMinioService.uploadFile.mockResolvedValue('file-url');
      submissionPhkSickRepository.create.mockReturnValue({});
      submissionPhkSickRepository.save.mockResolvedValue({ id: 1 });
      const mockFile = {
        fieldname: 'statement_sick_file',
        originalname: 'test.pdf',
        encoding: '7bit',
        mimetype: 'application/pdf',
        buffer: Buffer.from('test'),
        size: 1234,
        destination: '',
        filename: '',
        path: '',
        stream: undefined,
      } as Express.Multer.File;
      const result = await service.saveSubmissionPhkSick(
        { id: 1, short_nik: '123' },
        { statement_sick_file: mockFile },
      );
      expect(mockMinioService.uploadFile).toHaveBeenCalled();
      expect(result).toEqual({ id: 1 });
    });

    it('should use existing file if not provided', async () => {
      submissionPhkSickRepository.findOne.mockResolvedValue({
        statement_sick_file: 'existing-file',
      });
      submissionPhkSickRepository.create.mockReturnValue({});
      submissionPhkSickRepository.save.mockResolvedValue({ id: 2 });
      const result = await service.saveSubmissionPhkSick(
        { id: 2, short_nik: '123' },
        {},
      );
      expect(result).toEqual({ id: 2 });
    });
  });

  describe('getOffboardingSubmissionInterviewByShortNik', () => {
    it('should throw if submission not found', async () => {
      submissionPhkRepo.findOne.mockResolvedValue(null);
      await expect(
        service.getOffboardingSubmissionInterviewByShortNik(
          { short_nik: '123' } as any,
          {} as any,
        ),
      ).rejects.toThrow(ErrorException);
    });

    it('should return merged interview data', async () => {
      submissionPhkRepo.findOne.mockResolvedValue({
        id: 1,
        short_nik: '123',
        leader_nik: 'L1',
        indirect_leader_nik: 'L2',
        name: 'Test',
        job_grade_code: 'JG',
        corporate_band_code: 'CB',
        start_date: new Date(),
        submission_phk_type_code: 'CODE',
        submission_phk_type_name: 'NAME',
        submission_phk_category_code: 'CATCODE',
        submission_phk_category_name: 'CATNAME',
        applicant: 'APPL',
        submissionStatus: 'STATUS',
        draft_status: 'DRAFT',
        offboarding_submission_interview: [{ id: 1 }],
        offboarding_submission_interview_essay: [{ id: 2 }],
      });
      submissionPhkResignationRepository.findOne.mockResolvedValue({ id: 3 });
      submissionPhkSickRepository.findOne.mockResolvedValue({ id: 4 });
      const result = await service.getOffboardingSubmissionInterviewByShortNik(
        { short_nik: '123' } as any,
        {} as any,
      );
      expect(result.offboarding_submission_interview).toHaveLength(2);
      expect(result.submission_phk_resignation).toEqual({ id: 3 });
      expect(result.submission_phk_sick).toEqual({ id: 4 });
    });
  });

  describe('createSubmissionPhkRetirement', () => {
    it('should throw if not eligible for retirement', async () => {
      jest.spyOn(service, 'getEmployeeByNik').mockResolvedValue({
        retirement_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        short_nik: '123',
      } as any);
      await expect(
        service.createSubmissionPhkRetirement(
          { short_nik: '123' } as any,
          {} as any,
        ),
      ).rejects.toThrow(ErrorException);
    });

    it('should create retirement submission if not exists', async () => {
      const now = new Date();
      jest.spyOn(service, 'getEmployeeByNik').mockResolvedValue({
        retirement_date: now,
        short_nik: '123',
        leader_code: 'L1',
        indirect_leader_code: 'L2',
        name: 'Test',
        job_grade_code: 'JG',
        corporate_band_code: 'CB',
      } as any);
      submissionPhkRepo.findOne.mockResolvedValue(null);
      submissionPhkRepo.create.mockReturnValue({});
      submissionPhkRepo.save.mockResolvedValue({ id: 1, short_nik: '123' });
      submissionPhkRetireRepository.create.mockReturnValue({});
      submissionPhkRetireRepository.save.mockResolvedValue({});
      const result = await service.createSubmissionPhkRetirement(
        { short_nik: '123' } as any,
        {} as any,
      );
      expect(result.submission_phk_retire.short_nik).toBe('123');
    });

    it('should return existing retirement submission', async () => {
      const now = new Date();
      jest.spyOn(service, 'getEmployeeByNik').mockResolvedValue({
        retirement_date: now,
        short_nik: '123',
        leader_code: 'L1',
        indirect_leader_code: 'L2',
        name: 'Test',
        job_grade_code: 'JG',
        corporate_band_code: 'CB',
      } as any);
      submissionPhkRepo.findOne.mockResolvedValue({ id: 1, short_nik: '123' });
      const result = await service.createSubmissionPhkRetirement(
        { short_nik: '123' } as any,
        {} as any,
      );
      expect(result.submission_phk_retire.short_nik).toBe('123');
    });

    const setupCreateSubmissionPhkUndurDiriTest = () => {
      const data = {
        submission_phk_type_code: PhkTypeCodeEnum.PHK_UNDUR_DIRI,
        id: 1,
        short_nik: '123',
      };
      submissionPhkResignationRepository.create.mockReturnValue({});
      submissionPhkResignationRepository.save.mockResolvedValue({});
      jest
        .spyOn(service, 'createSubmissionPhkResignationInterview')
        .mockResolvedValue(undefined);
      return data;
    };

    const setupCreateSubmissionPhkSakitTest = () => {
      const data = {
        submission_phk_type_code: PhkTypeCodeEnum.PHK_SAKIT,
        id: 2,
        short_nik: '124',
      };
      jest.spyOn(service as any, 'saveSubmissionPhkSick').mockResolvedValue({});
      return data;
    };

    const setupCreateSubmissionPhkErrorTest = () => {
      const data = {
        submission_phk_type_code: PhkTypeCodeEnum.PHK_UNDUR_DIRI,
        id: 3,
        short_nik: '125',
      };
      submissionPhkResignationRepository.create.mockImplementation(() => {
        throw new Error('fail');
      });
      return data;
    };

    const setupUpdateSubmissionPhkUndurDiriTest = () => {
      const data = {
        submission_phk_type_code: PhkTypeCodeEnum.PHK_UNDUR_DIRI,
        id: 4,
        short_nik: '126',
      };
      submissionPhkResignationRepository.findOne.mockResolvedValue({});
      submissionPhkResignationRepository.create.mockReturnValue({});
      submissionPhkResignationRepository.save.mockResolvedValue({});
      jest
        .spyOn(service, 'updateSubmissionPhkResignationInterview')
        .mockResolvedValue(undefined);
      return data;
    };

    const setupUpdateSubmissionPhkSakitTest = () => {
      const data = {
        submission_phk_type_code: PhkTypeCodeEnum.PHK_SAKIT,
        id: 5,
        short_nik: '127',
      };
      jest.spyOn(service as any, 'saveSubmissionPhkSick').mockResolvedValue({});
      return data;
    };

    const setupUpdateSubmissionPhkErrorTest = () => {
      const data = {
        submission_phk_type_code: PhkTypeCodeEnum.PHK_UNDUR_DIRI,
        id: 6,
        short_nik: '128',
      };
      submissionPhkResignationRepository.findOne.mockImplementation(() => {
        throw new Error('fail');
      });
      return data;
    };

    describe('createSubmissionPhkEmployeeRelation', () => {
      it('should handle PHK_UNDUR_DIRI and call createSubmissionPhkResignationInterview', async () => {
        const data = setupCreateSubmissionPhkUndurDiriTest();

        await expect(
          (service as any).createSubmissionPhkEmployeeRelation(
            data,
            [{}, {}],
            {},
          ),
        ).resolves.not.toThrow();

        expect(submissionPhkResignationRepository.create).toHaveBeenCalled();
        expect(submissionPhkResignationRepository.save).toHaveBeenCalled();
        expect(
          service.createSubmissionPhkResignationInterview,
        ).toHaveBeenCalled();
      });

      it('should handle PHK_SAKIT and call saveSubmissionPhkSick', async () => {
        const data = setupCreateSubmissionPhkSakitTest();

        await expect(
          (service as any).createSubmissionPhkEmployeeRelation(data, [], {
            statement_sick_file: {},
          }),
        ).resolves.not.toThrow();

        expect(service.saveSubmissionPhkSick).toHaveBeenCalled();
      });

      it('should throw ErrorException on error', async () => {
        const data = setupCreateSubmissionPhkErrorTest();

        await expect(
          (service as any).createSubmissionPhkEmployeeRelation(data, [], {}),
        ).rejects.toThrow(ErrorException);
      });
    });

    describe('updateSubmissionPhkEmployeeRelation', () => {
      it('should handle PHK_UNDUR_DIRI and call updateSubmissionPhkResignationInterview', async () => {
        const data = setupUpdateSubmissionPhkUndurDiriTest();

        await expect(
          (service as any).updateSubmissionPhkEmployeeRelation(
            data,
            [{}, {}],
            {},
          ),
        ).resolves.not.toThrow();

        expect(submissionPhkResignationRepository.findOne).toHaveBeenCalled();
        expect(submissionPhkResignationRepository.create).toHaveBeenCalled();
        expect(submissionPhkResignationRepository.save).toHaveBeenCalled();
        expect(
          service.updateSubmissionPhkResignationInterview,
        ).toHaveBeenCalled();
      });

      it('should handle PHK_SAKIT and call saveSubmissionPhkSick', async () => {
        const data = setupUpdateSubmissionPhkSakitTest();

        await expect(
          (service as any).updateSubmissionPhkEmployeeRelation(data, [], {
            statement_sick_file: {},
          }),
        ).resolves.not.toThrow();

        expect(service.saveSubmissionPhkSick).toHaveBeenCalled();
      });

      it('should throw ErrorException on error', async () => {
        const data = setupUpdateSubmissionPhkErrorTest();

        await expect(
          (service as any).updateSubmissionPhkEmployeeRelation(data, [], {}),
        ).rejects.toThrow(ErrorException);
      });
    });
  });
});
