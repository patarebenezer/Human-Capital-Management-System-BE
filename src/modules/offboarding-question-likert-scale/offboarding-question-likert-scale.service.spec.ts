import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { OffBoardingQuestionLikertScale } from './entities/offboarding-question-likert-scale.entity';
import { OffBoardingQuestionLikertScaleService } from './offboarding-question-likert-scale.service';

jest.mock('nestjs-typeorm-paginate', () => ({
  paginate: jest.fn(),
}));

const mockRepository = () => ({
  insert: jest.fn(),
  findOneBy: jest.fn(),
  update: jest.fn(),
  findBy: jest.fn(),
  delete: jest.fn(),
});

const mockCacheService = () => ({
  // Add cache methods if needed
});

describe('OffBoardingQuestionLikertScaleService', () => {
  let service: OffBoardingQuestionLikertScaleService;
  let repository: jest.Mocked<Repository<OffBoardingQuestionLikertScale>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffBoardingQuestionLikertScaleService,
        {
          provide: getRepositoryToken(OffBoardingQuestionLikertScale),
          useFactory: mockRepository,
        },
        { provide: CacheService, useFactory: mockCacheService },
      ],
    }).compile();

    service = module.get<OffBoardingQuestionLikertScaleService>(
      OffBoardingQuestionLikertScaleService,
    );
    repository = module.get(getRepositoryToken(OffBoardingQuestionLikertScale));
  });

  describe('create', () => {
    it('should insert and return dto', async () => {
      const dto = { question: 'Q1' } as any;
      await expect(service.create(dto, {} as any)).resolves.toEqual(dto);
      expect(repository.insert).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('should call paginate with filter', async () => {
      (paginate as jest.Mock).mockResolvedValue('paginated');
      const result = await service.findAll('test', 1, 10);
      expect(paginate).toHaveBeenCalledWith(
        repository,
        { page: 1, limit: 10 },
        expect.objectContaining({
          where: { question: expect.any(Object) },
          order: { question: 'asc' },
        }),
      );
      expect(result).toBe('paginated');
    });

    it('should call paginate without filter', async () => {
      (paginate as jest.Mock).mockResolvedValue('paginated');
      await service.findAll('', 2, 5);
      expect(paginate).toHaveBeenCalledWith(
        repository,
        { page: 2, limit: 5 },
        expect.objectContaining({
          where: {},
          order: { question: 'asc' },
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return data if found', async () => {
      const data = { id: '1', question: 'Q' } as any;
      repository.findOneBy.mockResolvedValue(data);
      await expect(service.findOne('1')).resolves.toBe(data);
    });

    it('should throw NotFoundException if not found', async () => {
      repository.findOneBy.mockResolvedValue(undefined);
      await expect(service.findOne('2')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update and return success message', async () => {
      repository.update.mockResolvedValue({} as any);
      const dto = { question: 'Updated' } as any;
      await expect(service.update('1', dto, {} as any)).resolves.toBe(
        'success update',
      );
      expect(repository.update).toHaveBeenCalledWith('1', dto);
    });
  });

  describe('remove', () => {
    it('should delete if data exists', async () => {
      repository.findBy.mockResolvedValue([
        {
          id: '1',
          offboarding_question_id: 'qid',
          question: 'Sample question',
          status: true,
          offboarding_question: {} as any,
          offboarding_answer_likert_scale: [] as any,
        },
      ]);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      await expect(service.remove('1')).resolves.toEqual({ affected: 1 });
      expect(repository.delete).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException if data does not exist', async () => {
      repository.findBy.mockResolvedValue([]);
      await expect(service.remove('2')).rejects.toThrow(NotFoundException);
    });
  });
});
