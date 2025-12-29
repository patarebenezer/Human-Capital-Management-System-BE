import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateOffboardingAnswerLikertScaleDto } from './dto/create-offboarding-answer-likert-scale.dto';
import { UpdateOffboardingAnswerLikertScaleDto } from './dto/update-offboarding-answer-likert-scale.dto';
import { OffBoardingAnswerLikertScaleController } from './offboarding-answer-likert-scale.controller';
import { OffBoardingAnswerLikertScaleService } from './offboarding-answer-likert-scale.service';

describe('OffBoardingAnswerLikertScaleController', () => {
  let controller: OffBoardingAnswerLikertScaleController;
  let service: OffBoardingAnswerLikertScaleService;

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OffBoardingAnswerLikertScaleController],
      providers: [
        {
          provide: OffBoardingAnswerLikertScaleService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<OffBoardingAnswerLikertScaleController>(
      OffBoardingAnswerLikertScaleController,
    );
    service = module.get<OffBoardingAnswerLikertScaleService>(
      OffBoardingAnswerLikertScaleService,
    );
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should call service.create with correct params', async () => {
      const dto: CreateOffboardingAnswerLikertScaleDto = {
        answer: 'test',
      } as any;
      const agata = { user: 'user1' } as any;
      mockService.create.mockResolvedValue('created');
      const result = await controller.create(dto, agata);
      expect(service.create).toHaveBeenCalledWith(dto, agata);
      expect(result).toBe('created');
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with correct params', async () => {
      mockService.findAll.mockResolvedValue('all');
      const result = await controller.findAll(
        { page: 1, limit: 10 },
        'answer1',
      );
      expect(service.findAll).toHaveBeenCalledWith('answer1', 1, 10);
      expect(result).toBe('all');
    });
    it('should call service.findAll with undefined answer', async () => {
      mockService.findAll.mockResolvedValue('all');
      const result = await controller.findAll({ page: 2, limit: 5 }, 'answer1');
      expect(service.findAll).toHaveBeenCalledWith('answer1', 2, 5);
      expect(result).toBe('all');
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with valid uuid', async () => {
      mockService.findOne.mockResolvedValue('one');
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const result = await controller.findOne(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
      expect(result).toBe('one');
    });
    it('should throw BadRequestException for invalid uuid', () => {
      expect(() => controller.findOne('invalid-uuid')).toThrow(
        BadRequestException,
      );
    });
  });

  describe('update', () => {
    it('should call service.update with valid uuid', async () => {
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const dto: UpdateOffboardingAnswerLikertScaleDto = {
        answer: 'updated',
      } as any;
      const agata = { user: 'user2' } as any;
      mockService.update.mockResolvedValue('updated');
      const result = await controller.update(uuid, dto, agata);
      expect(service.update).toHaveBeenCalledWith(uuid, dto, agata);
      expect(result).toBe('updated');
    });
    it('should throw BadRequestException for invalid uuid', () => {
      expect(() => controller.update('bad-uuid', {} as any, {} as any)).toThrow(
        BadRequestException,
      );
    });
  });

  describe('remove', () => {
    it('should call service.remove with valid uuid', async () => {
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      mockService.remove.mockResolvedValue('removed');
      const result = await controller.remove(uuid);
      expect(service.remove).toHaveBeenCalledWith(uuid);
      expect(result).toBe('removed');
    });
    it('should throw BadRequestException for invalid uuid', () => {
      expect(() => controller.remove('bad-uuid')).toThrow(BadRequestException);
    });
  });
});
