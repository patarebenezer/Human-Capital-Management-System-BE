import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateOffboardingSubmissionInterviewDto } from './dto/create-offboarding-submission-interview.dto';
import { OffboardingSubmissionInterviewController } from './offboarding-submission-interview.controller';
import { OffboardingSubmissionInterviewService } from './offboarding-submission-interview.service';

describe('OffboardingSubmissionInterviewController', () => {
  let controller: OffboardingSubmissionInterviewController;
  let service: OffboardingSubmissionInterviewService;

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OffboardingSubmissionInterviewController],
      providers: [
        {
          provide: OffboardingSubmissionInterviewService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<OffboardingSubmissionInterviewController>(
      OffboardingSubmissionInterviewController,
    );
    service = module.get<OffboardingSubmissionInterviewService>(
      OffboardingSubmissionInterviewService,
    );
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should call service.create with correct dto', async () => {
      const dto: CreateOffboardingSubmissionInterviewDto = {
        /* mock dto fields */
      } as any;
      mockService.create.mockResolvedValue('created');
      const result = await controller.create(dto);
      expect(service.create).toHaveBeenCalledWith(dto);
      expect(result).toBe('created');
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with page and limit', async () => {
      mockService.findAll.mockResolvedValue('all');
      const page = 1;
      const limit = 10;
      const result = await controller.findAll({ page, limit });
      expect(service.findAll).toHaveBeenCalledWith(page, limit);
      expect(result).toBe('all');
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with valid uuid', async () => {
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      mockService.findOne.mockResolvedValue('one');
      const result = await controller.findOne(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
      expect(result).toBe('one');
    });

    it('should throw BadRequestException for invalid uuid', () => {
      expect(() => controller.findOne('invalid-uuid')).toThrow(
        BadRequestException,
      );
    });
  });
});
