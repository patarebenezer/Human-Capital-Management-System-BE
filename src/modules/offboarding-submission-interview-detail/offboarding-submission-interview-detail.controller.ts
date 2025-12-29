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
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateOffboardingSubmissionInterviewDetailDto } from './dto/create-offboarding-submission-interview-detail.dto';
import { OffboardingSubmissionInterviewDetailService } from './offboarding-submission-interview-detail.service';

@ApiTags('Offboarding Submission Interview Detail')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-submission-interview-detail',
})
export class OffboardingSubmissionInterviewDetailController {
  constructor(
    private readonly OffboardingSubmissionInterviewDetailService: OffboardingSubmissionInterviewDetailService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createOffboardingSubmissionInterviewDetailDto: CreateOffboardingSubmissionInterviewDetailDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.OffboardingSubmissionInterviewDetailService.create(
      createOffboardingSubmissionInterviewDetailDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(@Query() { page, limit }: OptionalPaginationParamsDto) {
    return this.OffboardingSubmissionInterviewDetailService.findAll(
      page,
      limit,
    );
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.OffboardingSubmissionInterviewDetailService.findOne(id);
  }
}
