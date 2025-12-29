import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateOffboardingQuestionDto } from './dto/create-offboarding-question.dto';
import { UpdateOffboardingQuestionDto } from './dto/update-offboarding-question.dto';
import { OffBoardingQuestionController } from './offboarding-question.controller';
import { OffBoardingQuestionService } from './offboarding-question.service';

const mockService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

const agataHeadersMock = { user: 'test-user' } as any;

describe('OffBoardingQuestionController', () => {
  let controller: OffBoardingQuestionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OffBoardingQuestionController],
      providers: [
        { provide: OffBoardingQuestionService, useValue: mockService },
      ],
    }).compile();

    controller = module.get<OffBoardingQuestionController>(
      OffBoardingQuestionController,
    );
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should call service.create with correct params', async () => {
      const dto: CreateOffboardingQuestionDto = {
        question: 'Q1',
        type: 'exit',
      } as any;
      mockService.create.mockResolvedValue('created');
      const result = await controller.create(dto, agataHeadersMock);
      expect(mockService.create).toHaveBeenCalledWith(dto, agataHeadersMock);
      expect(result).toBe('created');
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with type, page, limit', async () => {
      mockService.findAll.mockResolvedValue('all');
      const result = await controller.findAll({ page: 1, limit: 10 }, 'exit');
      expect(mockService.findAll).toHaveBeenCalledWith('exit', 1, 10);
      expect(result).toBe('all');
    });

    it('should call service.findAll with undefined type', async () => {
      mockService.findAll.mockResolvedValue('all');
      const result = await controller.findAll(
        { page: 2, limit: 5 },
        'offboarding-question',
      );
      expect(mockService.findAll).toHaveBeenCalledWith(
        'offboarding-question',
        2,
        5,
      );
      expect(result).toBe('all');
    });
  });

  describe('findOne', () => {
    it('should throw BadRequestException for invalid uuid', () => {
      expect(() => controller.findOne('invalid-uuid')).toThrow(
        BadRequestException,
      );
    });

    it('should call service.findOne for valid uuid', async () => {
      mockService.findOne.mockResolvedValue('found');
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const result = await controller.findOne(uuid);
      expect(mockService.findOne).toHaveBeenCalledWith(uuid);
      expect(result).toBe('found');
    });
  });

  describe('update', () => {
    it('should throw BadRequestException for invalid uuid', () => {
      expect(() =>
        controller.update('bad-uuid', {} as any, agataHeadersMock),
      ).toThrow(BadRequestException);
    });

    it('should call service.update for valid uuid', async () => {
      mockService.update.mockResolvedValue('updated');
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const dto: UpdateOffboardingQuestionDto = { question: 'Q2' } as any;
      const result = await controller.update(uuid, dto, agataHeadersMock);
      expect(mockService.update).toHaveBeenCalledWith(
        uuid,
        dto,
        agataHeadersMock,
      );
      expect(result).toBe('updated');
    });
  });

  describe('remove', () => {
    it('should throw BadRequestException for invalid uuid', () => {
      expect(() => controller.remove('bad-uuid')).toThrow(BadRequestException);
    });

    it('should call service.remove for valid uuid', async () => {
      mockService.remove.mockResolvedValue('deleted');
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const result = await controller.remove(uuid);
      expect(mockService.remove).toHaveBeenCalledWith(uuid);
      expect(result).toBe('deleted');
    });
  });
});
