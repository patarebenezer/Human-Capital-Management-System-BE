import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { OffboardingSubmissionInterviewEssay } from './entities/offboarding-submission-interview-essay.entity';
import { OffboardingSubmissionInterviewEssayService } from './offboarding-submission-interview-essay.service';

jest.mock('nestjs-typeorm-paginate', () => ({
  paginate: jest.fn(),
}));

const mockEssay = {
  id: 'uuid-123',
  answer: 'Test answer',
};

const mockCreateDto = {
  answer: 'Test answer',
};

describe('OffboardingSubmissionInterviewEssayService', () => {
  let service: OffboardingSubmissionInterviewEssayService;
  let repo: Repository<OffboardingSubmissionInterviewEssay>;

  const repoMock = {
    create: jest.fn(),
    save: jest.fn(),
    findOneBy: jest.fn(),
  };

  const cacheServiceMock = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffboardingSubmissionInterviewEssayService,
        {
          provide: getRepositoryToken(OffboardingSubmissionInterviewEssay),
          useValue: repoMock,
        },
        {
          provide: CacheService,
          useValue: cacheServiceMock,
        },
      ],
    }).compile();

    service = module.get<OffboardingSubmissionInterviewEssayService>(
      OffboardingSubmissionInterviewEssayService,
    );
    repo = module.get<Repository<OffboardingSubmissionInterviewEssay>>(
      getRepositoryToken(OffboardingSubmissionInterviewEssay),
    );

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and save an essay', async () => {
      repoMock.create.mockReturnValue(mockEssay);
      repoMock.save.mockResolvedValue(mockEssay);

      const result = await service.create(mockCreateDto as any);

      expect(repoMock.create).toHaveBeenCalledWith(mockCreateDto);
      expect(repoMock.save).toHaveBeenCalledWith(mockEssay);
      expect(result).toEqual(mockEssay);
    });
  });

  describe('findAll', () => {
    it('should paginate essays', async () => {
      const mockPaginated = { items: [mockEssay], meta: {} };
      (paginate as jest.Mock).mockResolvedValue(mockPaginated);

      const result = await service.findAll(1, 10);

      expect(paginate).toHaveBeenCalledWith(repo, { page: 1, limit: 10 }, {});
      expect(result).toEqual(mockPaginated);
    });
  });

  describe('findOne', () => {
    it('should return essay if found', async () => {
      repoMock.findOneBy.mockResolvedValue(mockEssay);

      const result = await service.findOne('uuid-123');

      expect(repoMock.findOneBy).toHaveBeenCalledWith({ id: 'uuid-123' });
      expect(result).toEqual(mockEssay);
    });

    it('should throw NotFoundException if essay not found', async () => {
      repoMock.findOneBy.mockResolvedValue(undefined);

      await expect(service.findOne('uuid-404')).rejects.toThrow(
        NotFoundException,
      );
      expect(repoMock.findOneBy).toHaveBeenCalledWith({ id: 'uuid-404' });
    });
  });
});
