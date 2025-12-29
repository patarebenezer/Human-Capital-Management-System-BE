import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { OffBoardingAnswerLikertScale } from './entities/offboarding-answer-likert-scale.entity';
import { OffBoardingAnswerLikertScaleService } from './offboarding-answer-likert-scale.service';

const mockRepository = () => ({
  insert: jest.fn(),
  findOneBy: jest.fn(),
  update: jest.fn(),
  findBy: jest.fn(),
  delete: jest.fn(),
});

const mockCacheService = () => ({
  // add cache methods if needed
});

describe('OffBoardingAnswerLikertScaleService', () => {
  let service: OffBoardingAnswerLikertScaleService;
  let repository: jest.Mocked<Repository<OffBoardingAnswerLikertScale>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffBoardingAnswerLikertScaleService,
        {
          provide: getRepositoryToken(OffBoardingAnswerLikertScale),
          useFactory: mockRepository,
        },
        { provide: CacheService, useFactory: mockCacheService },
      ],
    }).compile();

    service = module.get<OffBoardingAnswerLikertScaleService>(
      OffBoardingAnswerLikertScaleService,
    );
    repository = module.get(getRepositoryToken(OffBoardingAnswerLikertScale));
  });

  describe('create', () => {
    it('should insert and return dto', async () => {
      const dto = { answer: 'Yes', name: 'Test' } as any;
      await expect(service.create(dto, {} as any)).resolves.toEqual(dto);
      expect(repository.insert).toHaveBeenCalledWith(
        expect.objectContaining(dto),
      );
    });
  });

  describe('findAll', () => {
    it('should call paginate with correct params', async () => {
      const paginateMock = jest
        .spyOn(require('nestjs-typeorm-paginate'), 'paginate')
        .mockResolvedValue('paginated' as any);
      await expect(service.findAll('answer', 1, 10)).resolves.toBe('paginated');
      expect(paginateMock).toHaveBeenCalled();
      paginateMock.mockRestore();
    });
  });

  describe('findOne', () => {
    it('should return data if found', async () => {
      const data = { id: '1', answer: 'Yes' } as any;
      repository.findOneBy.mockResolvedValue(data);
      await expect(service.findOne('1')).resolves.toBe(data);
    });

    it('should throw NotFoundException if not found', async () => {
      repository.findOneBy.mockResolvedValue(undefined);
      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update and return success message', async () => {
      repository.update.mockResolvedValue({} as any);
      await expect(
        service.update('1', { answer: 'No' } as any, {} as any),
      ).resolves.toBe('success update');
      expect(repository.update).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({ answer: 'No' }),
      );
    });
  });

  describe('remove', () => {
    it('should delete if data exists', async () => {
      repository.findBy.mockResolvedValue([
        {
          id: '1',
          offboarding_question_id: 'q1',
          offboarding_question_likert_scale_id: 'l1',
          name: 'Test Name',
          value: 5,
          created_at: new Date(),
          updated_at: new Date(),
        } as any,
      ]);
      repository.delete.mockResolvedValue({ affected: 1 } as any);
      await expect(service.remove('1')).resolves.toEqual({ affected: 1 });
      expect(repository.delete).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException if data does not exist', async () => {
      repository.findBy.mockResolvedValue([]);
      await expect(service.remove('1')).rejects.toThrow(NotFoundException);
    });
  });
});
