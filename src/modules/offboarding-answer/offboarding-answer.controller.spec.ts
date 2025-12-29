import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateOffboardingAnswerDto } from './dto/create-offboarding-answer.dto';
import { UpdateOffboardingAnswerDto } from './dto/update-offboarding-answer.dto';
import { OffBoardingAnswerController } from './offboarding-answer.controller';
import { OffBoardingAnswerService } from './offboarding-answer.service';

const mockOffBoardingAnswerService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('OffBoardingAnswerController', () => {
  let controller: OffBoardingAnswerController;
  let service: OffBoardingAnswerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OffBoardingAnswerController],
      providers: [
        {
          provide: OffBoardingAnswerService,
          useValue: mockOffBoardingAnswerService,
        },
      ],
    }).compile();

    controller = module.get<OffBoardingAnswerController>(
      OffBoardingAnswerController,
    );
    service = module.get<OffBoardingAnswerService>(OffBoardingAnswerService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should call service.create with correct params', async () => {
      const dto: CreateOffboardingAnswerDto = { answer: 'test' } as any;
      const agata = { user: 'user1' } as any;
      mockOffBoardingAnswerService.create.mockResolvedValue('created');
      const result = await controller.create(dto, agata);
      expect(service.create).toHaveBeenCalledWith(dto, agata);
      expect(result).toBe('created');
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with correct params', async () => {
      mockOffBoardingAnswerService.findAll.mockResolvedValue(['item']);
      const result = await controller.findAll({ page: 1, limit: 10 }, 'answer');
      expect(service.findAll).toHaveBeenCalledWith('answer', 1, 10);
      expect(result).toEqual(['item']);
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with valid uuid', async () => {
      mockOffBoardingAnswerService.findOne.mockResolvedValue('found');
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const result = await controller.findOne(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
      expect(result).toBe('found');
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
      const dto: UpdateOffboardingAnswerDto = { answer: 'updated' } as any;
      const agata = { user: 'user1' } as any;
      mockOffBoardingAnswerService.update.mockResolvedValue('updated');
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
      mockOffBoardingAnswerService.remove.mockResolvedValue('deleted');
      const result = await controller.remove(uuid);
      expect(service.remove).toHaveBeenCalledWith(uuid);
      expect(result).toBe('deleted');
    });

    it('should throw BadRequestException for invalid uuid', () => {
      expect(() => controller.remove('bad-uuid')).toThrow(BadRequestException);
    });
  });
});
