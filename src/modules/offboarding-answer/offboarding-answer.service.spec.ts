import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Like, Repository } from 'typeorm';
import { OffBoardingAnswer } from './entities/offboarding-answer.entity';
import { OffBoardingAnswerService } from './offboarding-answer.service';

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

const mockCacheService = () => ({});

describe('OffBoardingAnswerService', () => {
  let service: OffBoardingAnswerService;
  let repo: jest.Mocked<Repository<OffBoardingAnswer>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffBoardingAnswerService,
        {
          provide: getRepositoryToken(OffBoardingAnswer),
          useFactory: mockRepository,
        },
        { provide: CacheService, useFactory: mockCacheService },
      ],
    }).compile();

    service = module.get<OffBoardingAnswerService>(OffBoardingAnswerService);
    repo = module.get(getRepositoryToken(OffBoardingAnswer));
  });

  describe('create', () => {
    it('should insert and return dto', async () => {
      const dto = { answer: 'test' } as any;
      await expect(service.create(dto, {} as any)).resolves.toEqual(dto);
      expect(repo.insert).toHaveBeenCalledWith(expect.objectContaining(dto));
    });
  });

  describe('findAll', () => {
    it('should call paginate with filter', async () => {
      (paginate as jest.Mock).mockResolvedValue('paginated');
      const result = await service.findAll('foo', 1, 10);
      expect(paginate).toHaveBeenCalledWith(
        repo,
        { page: 1, limit: 10 },
        expect.objectContaining({
          where: { answer: Like('%foo%') },
          order: { answer: 'asc' },
          relations: ['offboardingQuestion'],
        }),
      );
      expect(result).toBe('paginated');
    });

    it('should call paginate without filter', async () => {
      (paginate as jest.Mock).mockResolvedValue('paginated');
      await service.findAll('', 2, 5);
      expect(paginate).toHaveBeenCalledWith(
        repo,
        { page: 2, limit: 5 },
        expect.objectContaining({
          where: {},
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return data if found', async () => {
      const data = { id: '1' } as OffBoardingAnswer;
      repo.findOneBy.mockResolvedValue(data);
      await expect(service.findOne('1')).resolves.toBe(data);
    });

    it('should throw NotFoundException if not found', async () => {
      repo.findOneBy.mockResolvedValue(undefined);
      await expect(service.findOne('2')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update and return success', async () => {
      repo.update.mockResolvedValue({} as any);
      const dto = { answer: 'updated' } as any;
      await expect(service.update('1', dto, {} as any)).resolves.toBe(
        'success update',
      );
      expect(repo.update).toHaveBeenCalledWith(
        '1',
        expect.objectContaining(dto),
      );
    });
  });

  describe('remove', () => {
    it('should delete if data exists', async () => {
      repo.findBy.mockResolvedValue([
        {
          id: '1',
          offboarding_question_id: 'q1',
          answer: 'test answer',
          status: 'active',
          offboarding_question: {},
        } as unknown as OffBoardingAnswer,
      ]);
      repo.delete.mockResolvedValue({ affected: 1 } as any);
      await expect(service.remove('1')).resolves.toEqual({ affected: 1 });
      expect(repo.delete).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException if data does not exist', async () => {
      repo.findBy.mockResolvedValue([]);
      await expect(service.remove('2')).rejects.toThrow(NotFoundException);
    });
  });
});
