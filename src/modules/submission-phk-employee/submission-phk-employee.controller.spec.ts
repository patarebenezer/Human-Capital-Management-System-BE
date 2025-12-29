import { Test, TestingModule } from '@nestjs/testing';
import { CreateSubmissionPhkEmployeeDto } from './dto/create-submission-phk-employee.dto';
import { FindSubmissionPhkEmployeeRetireDto } from './dto/find-submission-phk-employee-retire.dto';
import { FindSubmissionPhkEmployeeDto } from './dto/find-submission-phk-employee.dto';
import { OffboardingSubmissionPhkSickFile } from './dto/offboarding-submission-phk-sick-file.dto';
import { SubmissionPhkEmployeeController } from './submission-phk-employee.controller';
import { SubmissionPhkEmployeeService } from './submission-phk-employee.service';

describe('SubmissionPhkEmployeeController', () => {
  let controller: SubmissionPhkEmployeeController;
  let service: SubmissionPhkEmployeeService;

  beforeEach(async () => {
    const mockService = {
      createSubmissionPhkEmployee: jest.fn(),
      getOffboardingSubmissionInterviewByShortNik: jest.fn(),
      createSubmissionPhkRetirement: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubmissionPhkEmployeeController],
      providers: [
        {
          provide: SubmissionPhkEmployeeService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<SubmissionPhkEmployeeController>(
      SubmissionPhkEmployeeController,
    );
    service = module.get<SubmissionPhkEmployeeService>(
      SubmissionPhkEmployeeService,
    );
  });

  describe('createSubmissionPhkEmployee', () => {
    it('should call service.createSubmissionPhkEmployee with correct params', async () => {
      const uploadedFile = { originalname: 'file.pdf' } as Express.Multer.File;
      const dto: CreateSubmissionPhkEmployeeDto = { some: 'data' } as any;
      const agata = { user: 'test' } as any;
      const file: OffboardingSubmissionPhkSickFile = {
        statement_sick_file: uploadedFile,
      };

      const expectedResult = { id: 1 };
      (service.createSubmissionPhkEmployee as jest.Mock).mockResolvedValue(
        expectedResult,
      );

      const result = await controller.createSubmissionPhkEmployee(
        uploadedFile,
        dto,
        agata,
      );

      expect(service.createSubmissionPhkEmployee).toHaveBeenCalledWith(
        file,
        dto,
        agata,
      );
      expect(result).toBe(expectedResult);
    });
  });

  describe('getSubmissionPhkInterviewByShortNik', () => {
    it('should call service.getOffboardingSubmissionInterviewByShortNik with correct params', async () => {
      const short_nik: FindSubmissionPhkEmployeeDto = { nik: '123' } as any;
      const agata = { user: 'test' } as any;
      const expectedResult = { interview: true };
      (
        service.getOffboardingSubmissionInterviewByShortNik as jest.Mock
      ).mockResolvedValue(expectedResult);

      const result = await controller.getSubmissionPhkInterviewByShortNik(
        short_nik,
        agata,
      );

      expect(
        service.getOffboardingSubmissionInterviewByShortNik,
      ).toHaveBeenCalledWith(short_nik, agata);
      expect(result).toBe(expectedResult);
    });
  });

  describe('getSubmissionPhkRetireByShortNik', () => {
    it('should call service.createSubmissionPhkRetirement with correct params', async () => {
      const short_nik: FindSubmissionPhkEmployeeRetireDto = {
        nik: '456',
      } as any;
      const agata = { user: 'test' } as any;
      const expectedResult = { retire: true };
      (service.createSubmissionPhkRetirement as jest.Mock).mockResolvedValue(
        expectedResult,
      );

      const result = await controller.getSubmissionPhkRetireByShortNik(
        short_nik,
        agata,
      );

      expect(service.createSubmissionPhkRetirement).toHaveBeenCalledWith(
        short_nik,
        agata,
      );
      expect(result).toBe(expectedResult);
    });
  });
});
