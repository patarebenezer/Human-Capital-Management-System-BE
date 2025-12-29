import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { CreateOffboardingSubmissionInterviewDto } from './dto/create-offboarding-submission-interview.dto';
import { OffboardingSubmissionInterview } from './entities/offboarding-submission-interview.entity';
import { OffboardingSubmissionInterviewService } from './offboarding-submission-interview.service';

jest.mock('nestjs-typeorm-paginate', () => ({
  paginate: jest.fn(),
}));

describe('OffboardingSubmissionInterviewService', () => {
  let service: OffboardingSubmissionInterviewService;
  let repo: Repository<OffboardingSubmissionInterview>;

  const mockRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOneBy: jest.fn(),
  };

  const mockCacheService = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffboardingSubmissionInterviewService,
        {
          provide: getRepositoryToken(OffboardingSubmissionInterview),
          useValue: mockRepo,
        },
        {
          provide: CacheService,
          useValue: mockCacheService,
        },
      ],
    }).compile();

    service = module.get<OffboardingSubmissionInterviewService>(
      OffboardingSubmissionInterviewService,
    );
    repo = module.get<Repository<OffboardingSubmissionInterview>>(
      getRepositoryToken(OffboardingSubmissionInterview),
    );

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and save an offboarding interview', async () => {
      const dto: CreateOffboardingSubmissionInterviewDto = {
        someField: 'value',
      } as any;
      const entity = { id: '1', ...dto } as OffboardingSubmissionInterview;
      mockRepo.create.mockReturnValue(entity);
      mockRepo.save.mockResolvedValue(entity);

      const result = await service.create(dto);

      expect(mockRepo.create).toHaveBeenCalledWith(dto);
      expect(mockRepo.save).toHaveBeenCalledWith(entity);
      expect(result).toBe(entity);
    });
  });

  describe('findAll', () => {
    it('should paginate results', async () => {
      const page = 1;
      const limit = 10;
      const paginatedResult = { items: [], meta: {} };
      (paginate as jest.Mock).mockResolvedValue(paginatedResult);

      const result = await service.findAll(page, limit);

      expect(paginate).toHaveBeenCalledWith(repo, { page, limit });
      expect(result).toBe(paginatedResult);
    });
  });

  describe('findOne', () => {
    it('should return the entity if found', async () => {
      const id = 'uuid-123';
      const entity = { id } as OffboardingSubmissionInterview;
      mockRepo.findOneBy.mockResolvedValue(entity);

      const result = await service.findOne(id);

      expect(mockRepo.findOneBy).toHaveBeenCalledWith({ id });
      expect(result).toBe(entity);
    });

    it('should throw NotFoundException if not found', async () => {
      const id = 'uuid-404';
      mockRepo.findOneBy.mockResolvedValue(undefined);

      await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
      expect(mockRepo.findOneBy).toHaveBeenCalledWith({ id });
    });
  });
});
