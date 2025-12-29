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
import { CreateOffboardingSubmissionInterviewEssayDto } from './dto/create-offboarding-submission-interview-essay.dto';
import { OffboardingSubmissionInterviewEssayService } from './offboarding-submission-interview-essay.service';

@ApiTags('Offboarding Submission Interview Essay')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-submission-interview-essay',
})
export class OffboardingSubmissionInterviewEssayController {
  constructor(
    private readonly OffboardingSubmissionInterviewEssayService: OffboardingSubmissionInterviewEssayService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createOffboardingSubmissionInterviewEssayDto: CreateOffboardingSubmissionInterviewEssayDto,
  ) {
    return this.OffboardingSubmissionInterviewEssayService.create(
      createOffboardingSubmissionInterviewEssayDto,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(@Query() { page, limit }: OptionalPaginationParamsDto) {
    return this.OffboardingSubmissionInterviewEssayService.findAll(page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.OffboardingSubmissionInterviewEssayService.findOne(id);
  }
}
