import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { statusDearis } from 'src/shared/utils/constant';
import { DearisReturnAssetsStatus } from 'src/shared/utils/enum';
import { ReturnAssetsService } from '../return-assets/return-assets.service';
import { OffboardingTaskReturnAssets } from './entities/offboarding-task-return-assets.entity';
import { OffboardingTaskReturnAssetsService } from './offboarding-task-return-assets.service';
const paginate = require('nestjs-typeorm-paginate').paginate;

const mockOffboardingTaskReturnAssetsRepo = () => ({
  insert: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  findOneBy: jest.fn(),
});

const mockReturnAssetsService = () => ({
  findIntern: jest.fn(),
});

const mockCacheService = () => ({});

describe('OffboardingTaskReturnAssetsService', () => {
  let service: OffboardingTaskReturnAssetsService;
  let repo: ReturnType<typeof mockOffboardingTaskReturnAssetsRepo>;
  let returnAssetsService: ReturnType<typeof mockReturnAssetsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffboardingTaskReturnAssetsService,
        {
          provide: getRepositoryToken(OffboardingTaskReturnAssets),
          useFactory: mockOffboardingTaskReturnAssetsRepo,
        },
        { provide: ReturnAssetsService, useFactory: mockReturnAssetsService },
        { provide: CacheService, useFactory: mockCacheService },
      ],
    }).compile();

    service = module.get<OffboardingTaskReturnAssetsService>(
      OffboardingTaskReturnAssetsService,
    );
    repo = module.get(getRepositoryToken(OffboardingTaskReturnAssets));
    returnAssetsService = module.get(ReturnAssetsService);
  });

  describe('create', () => {
    it('should insert and update status, then return dto', async () => {
      const dto = { submission_phk_id: 'phk-1', foo: 'bar' } as any;
      const fakeEntity = { id: 'id-1' };
      repo.insert.mockResolvedValue(undefined);
      repo.findOne.mockResolvedValue(fakeEntity);
      repo.update.mockResolvedValue(undefined);

      const result = await service.create(dto, {} as any);

      expect(repo.insert).toHaveBeenCalledWith(expect.objectContaining(dto));
      expect(repo.findOne).toHaveBeenCalledWith({
        where: { submission_phk_id: dto.submission_phk_id },
      });
      expect(repo.update).toHaveBeenCalledWith(fakeEntity.id, {
        status: DearisReturnAssetsStatus.SK_PHK_BELUM_DIBUAT,
      });
      expect(result).toBe(dto);
    });
  });

  describe('findAll', () => {
    it('should paginate with filter', async () => {
      const spy = jest
        .spyOn(require('nestjs-typeorm-paginate'), 'paginate')
        .mockResolvedValue('paginated');
      const result = await service.findAll('123', 1, 10);
      expect(spy).toHaveBeenCalledWith(
        repo,
        { page: 1, limit: 10 },
        { where: { short_nik: '123' }, order: { short_nik: 'asc' } },
      );
      expect(result).toBe('paginated');
      spy.mockRestore();
    });

    it('should paginate without filter', async () => {
      const spy = jest
        .spyOn(require('nestjs-typeorm-paginate'), 'paginate')
        .mockResolvedValue('paginated');
      await service.findAll('', 2, 5);
      expect(spy).toHaveBeenCalledWith(
        repo,
        { page: 2, limit: 5 },
        { where: {}, order: { short_nik: 'asc' } },
      );
      spy.mockRestore();
    });
  });

  describe('findOne', () => {
    it('should return entity if found', async () => {
      const entity = { id: 'id-1' };
      repo.findOneBy.mockResolvedValue(entity);
      const result = await service.findOne('id-1');
      expect(result).toBe(entity);
    });

    it('should throw NotFoundException if not found', async () => {
      repo.findOneBy.mockResolvedValue(undefined);
      await expect(service.findOne('id-2')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getProgressByPhk', () => {
    it('should return true if all inventories are returned', async () => {
      returnAssetsService.findIntern.mockResolvedValue({
        inventories: [
          { status: statusDearis.RETURNED },
          { status: statusDearis.RETURNED },
        ],
      });
      const result = await service.getProgressByPhk('phk-1');
      expect(result).toBe(true);
    });

    it('should return false if some inventories are not returned', async () => {
      returnAssetsService.findIntern.mockResolvedValue({
        inventories: [
          { status: statusDearis.RETURNED },
          { status: 'NOT_RETURNED' },
        ],
      });
      const result = await service.getProgressByPhk('phk-2');
      expect(result).toBe(false);
    });

    it('should return false if inventories is empty', async () => {
      returnAssetsService.findIntern.mockResolvedValue({ inventories: [] });
      const result = await service.getProgressByPhk('phk-3');
      expect(result).toBe(false);
    });

    it('should return false if data is undefined', async () => {
      returnAssetsService.findIntern.mockResolvedValue(undefined);
      const result = await service.getProgressByPhk('phk-4');
      expect(result).toBe(false);
    });
  });
});
