import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateOffboardingQuestionGroupDto } from './dto/create-offboarding-question-group.dto';
import { UpdateOffboardingQuestionGroupDto } from './dto/update-offboarding-question-group.dto';
import { OffBoardingQuestionGroupController } from './offboarding-question-group.controller';
import { OffBoardingQuestionGroupService } from './offboarding-question-group.service';

const mockService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('OffBoardingQuestionGroupController', () => {
  let controller: OffBoardingQuestionGroupController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OffBoardingQuestionGroupController],
      providers: [
        { provide: OffBoardingQuestionGroupService, useValue: mockService },
      ],
    }).compile();

    controller = module.get<OffBoardingQuestionGroupController>(
      OffBoardingQuestionGroupController,
    );
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should call service.create with correct params', async () => {
      const dto: CreateOffboardingQuestionGroupDto = {
        name: 'Test Group',
      } as any;
      const agata = { user: 'test' } as any;
      mockService.create.mockResolvedValue('created');
      const result = await controller.create(dto, agata);
      expect(mockService.create).toHaveBeenCalledWith(dto, agata);
      expect(result).toBe('created');
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with correct params', async () => {
      mockService.findAll.mockResolvedValue('all');
      const result = await controller.findAll({ page: 1, limit: 10 }, 'group');
      expect(mockService.findAll).toHaveBeenCalledWith('group', 1, 10);
      expect(result).toBe('all');
    });
    it('should call service.findAll with undefined name', async () => {
      mockService.findAll.mockResolvedValue('all');
      const result = await controller.findAll(
        { page: 2, limit: 5 },
        'offboarding-question-group',
      );
      expect(mockService.findAll).toHaveBeenCalledWith(
        'offboarding-question-group',
        2,
        5,
      );
      expect(result).toBe('all');
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with valid uuid', async () => {
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      mockService.findOne.mockResolvedValue('one');
      const result = await controller.findOne(uuid);
      expect(mockService.findOne).toHaveBeenCalledWith(uuid);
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
      const dto: UpdateOffboardingQuestionGroupDto = { name: 'Updated' } as any;
      const agata = { user: 'test' } as any;
      mockService.update.mockResolvedValue('updated');
      const result = await controller.update(uuid, dto, agata);
      expect(mockService.update).toHaveBeenCalledWith(uuid, dto, agata);
      expect(result).toBe('updated');
    });
    it('should throw BadRequestException for invalid uuid', () => {
      expect(() =>
        controller.update('invalid-uuid', {} as any, {} as any),
      ).toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should call service.remove with valid uuid', async () => {
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      mockService.remove.mockResolvedValue('removed');
      const result = await controller.remove(uuid);
      expect(mockService.remove).toHaveBeenCalledWith(uuid);
      expect(result).toBe('removed');
    });
    it('should throw BadRequestException for invalid uuid', () => {
      expect(() => controller.remove('invalid-uuid')).toThrow(
        BadRequestException,
      );
    });
  });
});
