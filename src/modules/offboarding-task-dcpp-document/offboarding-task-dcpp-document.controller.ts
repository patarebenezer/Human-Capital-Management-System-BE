import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiBasicAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { responseMessage } from 'src/shared/utils/constant';
import { UpdateApprovalDto } from '../submission-phk/dto/update-approval.dto';
import { CreateOffboardingTaskDcppDocumentDto } from './dto/create-offboarding-task-dcpp-document.dto';
import { FindOffboardingTaskDcppDocumentDto } from './dto/find-offboarding-task-dcpp-document.dto';
import { OffboardingTaskDcppDocumentService } from './offboarding-task-dcpp-document.service';
import { OffboardingTaskDcppDocumentType } from './type/offboarding-task-dcpp-document.type';

@ApiTags('Offboarding Task DCPP Document')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-task-dcpp-document',
})
export class OffboardingTaskDcppDocumentController {
  constructor(
    private readonly OffboardingTaskDcppDocumentService: OffboardingTaskDcppDocumentService,
  ) {}

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'sk_employee_candidate', maxCount: 1 },
      { name: 'ktp', maxCount: 1 },
      { name: 'taspen_participant_document', maxCount: 1 },
      { name: 'child_birth_document', maxCount: 1 },
      { name: 'personal_bank_document', maxCount: 1 },
      { name: 'sk_position', maxCount: 1 },
      { name: 'family_card_document', maxCount: 1 },
      { name: 'marriage_document', maxCount: 1 },
      { name: 'profile_image', maxCount: 1 },
    ]),
  )
  @ApiConsumes('multipart/form-data')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @UploadedFiles() files: OffboardingTaskDcppDocumentType,
    @Body()
    createOffboardingTaskDcppDocumentDto: CreateOffboardingTaskDcppDocumentDto,
  ) {
    return this.OffboardingTaskDcppDocumentService.create(
      files,
      createOffboardingTaskDcppDocumentDto,
    );
  }

  @Post('submission-phk')
  @ResponseMessage(responseMessage.SUCCESS)
  getDcppByShortNik(
    @Body()
    dto: FindOffboardingTaskDcppDocumentDto,
  ) {
    return this.OffboardingTaskDcppDocumentService.getDcppByShortNik(
      dto.submission_phk_id,
    );
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.OffboardingTaskDcppDocumentService.findOne(id);
  }

  @Patch(':id/approval')
  @ResponseMessage(responseMessage.SUCCESS)
  submissionPhkAbsenApproval(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateApprovalDto,
  ) {
    return this.OffboardingTaskDcppDocumentService.updateStatus(
      id,
      dto.isApproved,
      dto.comment,
    );
  }
}
