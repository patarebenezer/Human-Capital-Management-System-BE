import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Like, Repository } from 'typeorm';
import { CreateOffboardingQuestionGroupDto } from './dto/create-offboarding-question-group.dto';
import { UpdateOffboardingQuestionGroupDto } from './dto/update-offboarding-question-group.dto';
import { OffBoardingQuestionGroup } from './entities/offboarding-question-group.entity';
import { OffBoardingQuestionGroupService } from './offboarding-question-group.service';
const { paginate } = require('nestjs-typeorm-paginate');

jest.mock('nestjs-typeorm-paginate', () => ({
  paginate: jest.fn(),
}));

const mockRepo = () => ({
  insert: jest.fn(),
  findOneBy: jest.fn(),
  update: jest.fn(),
  findBy: jest.fn(),
  delete: jest.fn(),
});

const mockCacheService = () => ({});

describe('OffBoardingQuestionGroupService', () => {
  let service: OffBoardingQuestionGroupService;
  let repo: jest.Mocked<Repository<OffBoardingQuestionGroup>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffBoardingQuestionGroupService,
        {
          provide: getRepositoryToken(OffBoardingQuestionGroup),
          useFactory: mockRepo,
        },
        { provide: CacheService, useFactory: mockCacheService },
      ],
    }).compile();

    service = module.get<OffBoardingQuestionGroupService>(
      OffBoardingQuestionGroupService,
    );
    repo = module.get(getRepositoryToken(OffBoardingQuestionGroup));
  });

  describe('create', () => {
    it('should insert and return dto', async () => {
      const dto: CreateOffboardingQuestionGroupDto = { name: 'Group 1' } as any;
      repo.insert.mockResolvedValue(undefined as any);

      const result = await service.create(dto, {} as any);

      expect(repo.insert).toHaveBeenCalledWith(expect.objectContaining(dto));
      expect(result).toEqual(dto);
    });
  });

  describe('findAll', () => {
    it('should call paginate with filter when name is provided', async () => {
      paginate.mockResolvedValue('paginatedResult');
      const name = 'test';
      const page = 1;
      const limit = 10;

      const result = await service.findAll(name, page, limit);

      expect(paginate).toHaveBeenCalledWith(
        repo,
        { page, limit },
        expect.objectContaining({
          where: { name: Like(`%${name}%`) },
          order: { name: 'asc' },
        }),
      );
      expect(result).toBe('paginatedResult');
    });

    it('should call paginate with empty filter when name is not provided', async () => {
      paginate.mockResolvedValue('paginatedResult');

      await service.findAll('', 1, 10);

      expect(paginate).toHaveBeenCalledWith(
        repo,
        { page: 1, limit: 10 },
        expect.objectContaining({
          where: {},
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return data if found', async () => {
      const data = { id: '1', name: 'Group' } as OffBoardingQuestionGroup;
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
      repo.update.mockResolvedValue(undefined as any);
      const dto: UpdateOffboardingQuestionGroupDto = { name: 'Updated' } as any;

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
      repo.findBy.mockResolvedValue([{ id: '1' } as OffBoardingQuestionGroup]);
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
