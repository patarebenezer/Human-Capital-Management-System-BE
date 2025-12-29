import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { CreateOffboardingSubmissionInterviewDetailDto } from './dto/create-offboarding-submission-interview-detail.dto';
import { OffboardingSubmissionInterviewDetail } from './entities/offboarding-submission-interview-detail.entity';
import { OffboardingSubmissionInterviewDetailService } from './offboarding-submission-interview-detail.service';
const paginate = require('nestjs-typeorm-paginate').paginate;

const mockRepository = () => ({
  insert: jest.fn(),
  findOneBy: jest.fn(),
});

const mockCacheService = () => ({
  // add cache methods if needed
});

describe('OffboardingSubmissionInterviewDetailService', () => {
  let service: OffboardingSubmissionInterviewDetailService;
  let repository: jest.Mocked<Repository<OffboardingSubmissionInterviewDetail>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffboardingSubmissionInterviewDetailService,
        {
          provide: getRepositoryToken(OffboardingSubmissionInterviewDetail),
          useFactory: mockRepository,
        },
        { provide: CacheService, useFactory: mockCacheService },
      ],
    }).compile();

    service = module.get<OffboardingSubmissionInterviewDetailService>(
      OffboardingSubmissionInterviewDetailService,
    );
    repository = module.get(
      getRepositoryToken(OffboardingSubmissionInterviewDetail),
    );
  });

  describe('create', () => {
    it('should insert and return dto', async () => {
      const dto: CreateOffboardingSubmissionInterviewDetailDto = {
        foo: 'bar',
      } as any;
      const agata = { user: 'test' } as any;
      repository.insert.mockResolvedValue(undefined);

      const result = await service.create(dto, agata);

      expect(repository.insert).toHaveBeenCalledWith({ ...dto });
      expect(result).toEqual(dto);
    });
  });

  describe('findAll', () => {
    it('should call paginate with correct params', async () => {
      const spy = jest
        .spyOn(require('nestjs-typeorm-paginate'), 'paginate')
        .mockResolvedValue('paginated' as any);

      const result = await service.findAll(1, 10);

      expect(spy).toHaveBeenCalledWith(repository, { page: 1, limit: 10 }, {});
      expect(result).toBe('paginated');
      spy.mockRestore();
    });
  });

  describe('findOne', () => {
    it('should return data if found', async () => {
      const entity = {
        id: '123',
        foo: 'bar',
      } as unknown as OffboardingSubmissionInterviewDetail;
      repository.findOneBy.mockResolvedValue(entity);

      const result = await service.findOne('123');

      expect(repository.findOneBy).toHaveBeenCalledWith({ id: '123' });
      expect(result).toBe(entity);
    });

    it('should throw NotFoundException if not found', async () => {
      repository.findOneBy.mockResolvedValue(undefined);

      await expect(service.findOne('not-exist')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
