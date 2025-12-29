import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateSubmissionPhkEmployeeDto } from './dto/create-submission-phk-employee.dto';
import { FindSubmissionPhkEmployeeRetireDto } from './dto/find-submission-phk-employee-retire.dto';
import { FindSubmissionPhkEmployeeDto } from './dto/find-submission-phk-employee.dto';
import { OffboardingSubmissionPhkSickFile } from './dto/offboarding-submission-phk-sick-file.dto';
import { SubmissionPhkEmployeeService } from './submission-phk-employee.service';

@ApiTags('Submission Phk Employee')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'submission-phk-employee',
})
export class SubmissionPhkEmployeeController {
  constructor(
    private readonly SubmissionPhkEmployeeService: SubmissionPhkEmployeeService,
  ) {}

  @Post('submission-phk')
  @UseInterceptors(FileInterceptor('statement_sick_file'))
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  createSubmissionPhkEmployee(
    @UploadedFile() uploadedFile: Express.Multer.File,
    @Body() dto: CreateSubmissionPhkEmployeeDto,
    @Agata() agata: AgataHeaders,
  ) {
    const file: OffboardingSubmissionPhkSickFile = {
      statement_sick_file: uploadedFile,
    };

    return this.SubmissionPhkEmployeeService.createSubmissionPhkEmployee(
      file,
      dto,
      agata,
    );
  }

  @Post('submission-phk-interview/short-nik')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  getSubmissionPhkInterviewByShortNik(
    @Body() short_nik: FindSubmissionPhkEmployeeDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.SubmissionPhkEmployeeService.getOffboardingSubmissionInterviewByShortNik(
      short_nik,
      agata,
    );
  }

  @Post('submission-phk-retire/short-nik')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  getSubmissionPhkRetireByShortNik(
    @Body() short_nik: FindSubmissionPhkEmployeeRetireDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.SubmissionPhkEmployeeService.createSubmissionPhkRetirement(
      short_nik,
      agata,
    );
  }
}
