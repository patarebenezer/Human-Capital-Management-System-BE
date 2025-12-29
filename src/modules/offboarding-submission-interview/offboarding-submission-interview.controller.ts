import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateOffboardingSubmissionInterviewDto } from './dto/create-offboarding-submission-interview.dto';
import { OffboardingSubmissionInterviewService } from './offboarding-submission-interview.service';

@ApiTags('Offboarding Submission Interview')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-submission-interview',
})
export class OffboardingSubmissionInterviewController {
  constructor(
    private readonly OffboardingSubmissionInterviewService: OffboardingSubmissionInterviewService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createOffboardingSubmissionInterviewDto: CreateOffboardingSubmissionInterviewDto,
  ) {
    return this.OffboardingSubmissionInterviewService.create(
      createOffboardingSubmissionInterviewDto,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(@Query() { page, limit }: OptionalPaginationParamsDto) {
    return this.OffboardingSubmissionInterviewService.findAll(page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.OffboardingSubmissionInterviewService.findOne(id);
  }
}
