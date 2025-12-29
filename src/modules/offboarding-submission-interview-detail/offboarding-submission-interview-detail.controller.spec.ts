import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateOffboardingSubmissionInterviewDetailDto } from './dto/create-offboarding-submission-interview-detail.dto';
import { OffboardingSubmissionInterviewDetailController } from './offboarding-submission-interview-detail.controller';
import { OffboardingSubmissionInterviewDetailService } from './offboarding-submission-interview-detail.service';

describe('OffboardingSubmissionInterviewDetailController', () => {
  let controller: OffboardingSubmissionInterviewDetailController;
  let service: OffboardingSubmissionInterviewDetailService;

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OffboardingSubmissionInterviewDetailController],
      providers: [
        {
          provide: OffboardingSubmissionInterviewDetailService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<OffboardingSubmissionInterviewDetailController>(
      OffboardingSubmissionInterviewDetailController,
    );
    service = module.get<OffboardingSubmissionInterviewDetailService>(
      OffboardingSubmissionInterviewDetailService,
    );
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should call service.create with correct params', async () => {
      const dto: CreateOffboardingSubmissionInterviewDetailDto = {
        /* mock dto fields */
      } as any;
      const agata = { user: 'test-user' } as any;
      const result = { id: 'uuid' };
      mockService.create.mockResolvedValue(result);

      const response = await controller.create(dto, agata);

      expect(service.create).toHaveBeenCalledWith(dto, agata);
      expect(response).toBe(result);
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with page and limit', async () => {
      const page = 1;
      const limit = 10;
      const result = [{ id: 'uuid1' }, { id: 'uuid2' }];
      mockService.findAll.mockResolvedValue(result);

      const response = await controller.findAll({ page, limit });

      expect(service.findAll).toHaveBeenCalledWith(page, limit);
      expect(response).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with valid uuid', async () => {
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const result = { id: uuid };
      mockService.findOne.mockResolvedValue(result);

      const response = await controller.findOne(uuid);

      expect(service.findOne).toHaveBeenCalledWith(uuid);
      expect(response).toBe(result);
    });

    it('should throw BadRequestException for invalid uuid', () => {
      const invalidUuid = 'not-a-uuid';

      expect(() => controller.findOne(invalidUuid)).toThrow(
        BadRequestException,
      );
    });
  });
});
