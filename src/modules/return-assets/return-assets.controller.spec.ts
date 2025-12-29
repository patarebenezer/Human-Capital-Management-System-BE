import { Test, TestingModule } from '@nestjs/testing';
import { ReturnAssetsDetailSerialNumberDto } from './dto/return-assets-detail-serial-number.dto';
import { ReturnAssetsSubmissionPhkDto } from './dto/return-assets-submission-phk.dto';
import { AssetsPresenter } from './presenter/return-assets-presenter';
import { ReturnAssetsController } from './return-assets.controller';
import { ReturnAssetsService } from './return-assets.service';

describe('ReturnAssetsController', () => {
  let controller: ReturnAssetsController;
  let service: ReturnAssetsService;

  const mockReturnAssetsService = {
    findAll: jest.fn(),
    findBySerialNumber: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReturnAssetsController],
      providers: [
        {
          provide: ReturnAssetsService,
          useValue: mockReturnAssetsService,
        },
      ],
    }).compile();

    controller = module.get<ReturnAssetsController>(ReturnAssetsController);
    service = module.get<ReturnAssetsService>(ReturnAssetsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should call service.findAll with correct params and return result', async () => {
      const dto: ReturnAssetsSubmissionPhkDto = {
        /* mock properties */
      } as any;
      const agata = { user: 'test' } as any;
      const result = [{ id: 1 }];
      mockReturnAssetsService.findAll.mockResolvedValue(result);

      const response = await controller.findAll(dto, agata);

      expect(service.findAll).toHaveBeenCalledWith(dto, agata);
      expect(response).toBe(result);
    });
  });

  describe('findBySerialNumber', () => {
    it('should call service.findBySerialNumber and map result to presenter', async () => {
      const dto: ReturnAssetsDetailSerialNumberDto = {
        serial_number: 'SN123',
      } as any;
      const agata = { user: 'test' } as any;
      const serviceResult = { asset: 'test-asset' };
      const presenterResult = { mapped: true } as any;

      mockReturnAssetsService.findBySerialNumber.mockResolvedValue(
        serviceResult,
      );
      jest
        .spyOn(AssetsPresenter, 'mapToAssetsDetailPresenter')
        .mockReturnValue(presenterResult);

      const response = await controller.findBySerialNumber(dto, agata);

      expect(service.findBySerialNumber).toHaveBeenCalledWith('SN123', agata);
      expect(AssetsPresenter.mapToAssetsDetailPresenter).toHaveBeenCalledWith(
        serviceResult,
      );
      expect(response).toBe(presenterResult);
    });
  });
});
