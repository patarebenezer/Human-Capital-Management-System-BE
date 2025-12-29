import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Like, Repository } from 'typeorm';
import { CreateOffboardingQuestionDto } from './dto/create-offboarding-question.dto';
import { UpdateOffboardingQuestionDto } from './dto/update-offboarding-question.dto';
import { OffBoardingQuestion } from './entities/offboarding-question.entity';
import { OffBoardingQuestionService } from './offboarding-question.service';
const { paginate } = require('nestjs-typeorm-paginate');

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

describe('OffBoardingQuestionService', () => {
  let service: OffBoardingQuestionService;
  let repo: jest.Mocked<Repository<OffBoardingQuestion>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffBoardingQuestionService,
        {
          provide: getRepositoryToken(OffBoardingQuestion),
          useFactory: mockRepository,
        },
        { provide: CacheService, useFactory: mockCacheService },
      ],
    }).compile();

    service = module.get<OffBoardingQuestionService>(
      OffBoardingQuestionService,
    );
    repo = module.get(getRepositoryToken(OffBoardingQuestion));
  });

  describe('create', () => {
    it('should insert a new question and return dto', async () => {
      const dto: CreateOffboardingQuestionDto = { type: 'test' } as any;
      repo.insert.mockResolvedValue(undefined);

      const result = await service.create(dto, {} as any);

      expect(repo.insert).toHaveBeenCalledWith(expect.objectContaining(dto));
      expect(result).toEqual(dto);
    });
  });

  describe('findAll', () => {
    it('should call paginate with correct params', async () => {
      paginate.mockResolvedValue('paginatedResult');
      const type = 'type1';
      const page = 1;
      const limit = 10;

      const result = await service.findAll(type, page, limit);

      expect(paginate).toHaveBeenCalledWith(
        repo,
        { page, limit },
        expect.objectContaining({
          where: { type: Like(`%${type}%`) },
          order: { type: 'asc' },
          relations: ['offboardingQuestionGroup'],
        }),
      );
      expect(result).toBe('paginatedResult');
    });

    it('should call paginate without type filter', async () => {
      paginate.mockResolvedValue('paginatedResult');

      await service.findAll('', 2, 5);

      expect(paginate).toHaveBeenCalledWith(
        repo,
        { page: 2, limit: 5 },
        expect.objectContaining({
          where: {},
          order: { type: 'asc' },
          relations: ['offboardingQuestionGroup'],
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return data if found', async () => {
      const data = { id: '1', type: 'test' } as OffBoardingQuestion;
      repo.findOneBy.mockResolvedValue(data);

      const result = await service.findOne('1');

      expect(repo.findOneBy).toHaveBeenCalledWith({ id: '1' });
      expect(result).toBe(data);
    });

    it('should throw NotFoundException if not found', async () => {
      repo.findOneBy.mockResolvedValue(undefined);

      await expect(service.findOne('2')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update and return success message', async () => {
      repo.update.mockResolvedValue(undefined);
      const dto: UpdateOffboardingQuestionDto = { type: 'updated' } as any;

      const result = await service.update('1', dto, {} as any);

      expect(repo.update).toHaveBeenCalledWith(
        '1',
        expect.objectContaining(dto),
      );
      expect(result).toBe('success update');
    });
  });

  describe('remove', () => {
    it('should delete if data exists', async () => {
      repo.findBy.mockResolvedValue([{ id: '1' } as OffBoardingQuestion]);
      repo.delete.mockResolvedValue({ affected: 1 } as any);

      const result = await service.remove('1');

      expect(repo.findBy).toHaveBeenCalledWith({ id: '1' });
      expect(repo.delete).toHaveBeenCalledWith('1');
      expect(result).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException if data does not exist', async () => {
      repo.findBy.mockResolvedValue([]);

      await expect(service.remove('2')).rejects.toThrow(NotFoundException);
    });
  });
});
