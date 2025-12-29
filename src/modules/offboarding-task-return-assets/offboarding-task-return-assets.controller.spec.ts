import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateOffboardingTaskReturnAssetsDto } from './dto/create-offboarding-task-return-assets.dto';
import { FindAllOffboardingTaskReturnAssetsDto } from './dto/find-offboarding-task-return-assets.dto';
import { OffboardingTaskReturnAssetsController } from './offboarding-task-return-assets.controller';
import { OffboardingTaskReturnAssetsService } from './offboarding-task-return-assets.service';

describe('OffboardingTaskReturnAssetsController', () => {
  let controller: OffboardingTaskReturnAssetsController;
  let service: OffboardingTaskReturnAssetsService;

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OffboardingTaskReturnAssetsController],
      providers: [
        {
          provide: OffboardingTaskReturnAssetsService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<OffboardingTaskReturnAssetsController>(
      OffboardingTaskReturnAssetsController,
    );
    service = module.get<OffboardingTaskReturnAssetsService>(
      OffboardingTaskReturnAssetsService,
    );
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should call service.create with correct params', async () => {
      const dto: CreateOffboardingTaskReturnAssetsDto = {
        /* mock properties */
      } as any;
      const agata = { user: 'test' } as any;
      mockService.create.mockResolvedValue('created');
      const result = await controller.create(dto, agata);
      expect(service.create).toHaveBeenCalledWith(dto, agata);
      expect(result).toBe('created');
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with correct params', async () => {
      const pagination = { page: 1, limit: 10 };
      const query: FindAllOffboardingTaskReturnAssetsDto = {
        short_nik: '123',
      } as any;
      mockService.findAll.mockResolvedValue('all');
      const result = await controller.findAll(pagination, query);
      expect(service.findAll).toHaveBeenCalledWith('123', 1, 10);
      expect(result).toBe('all');
    });

    it('should call service.findAll with undefined short_nik', async () => {
      const pagination = { page: 2, limit: 5 };
      const query: FindAllOffboardingTaskReturnAssetsDto = {} as any;
      mockService.findAll.mockResolvedValue('all2');
      const result = await controller.findAll(pagination, query);
      expect(service.findAll).toHaveBeenCalledWith(undefined, 2, 5);
      expect(result).toBe('all2');
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with valid uuid', async () => {
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      mockService.findOne.mockResolvedValue('one');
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
});
