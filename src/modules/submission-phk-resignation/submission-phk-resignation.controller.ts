import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBasicAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateSubmissionPhkResignationDto } from './dto/create-submission-phk-resignation.dto';
import { FindAllSubmissionPhkResignationDto } from './dto/find-submission-phk-resignation.dto';
import { SubmissionPhkResignationService } from './submission-phk-resignation.service';

@ApiTags('Submission Phk Resignation')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'submission-phk-resignation',
})
export class SubmissionPhkResignationController {
  constructor(
    private readonly SubmissionPhkResignationService: SubmissionPhkResignationService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createSubmissionPhkResignationDto: CreateSubmissionPhkResignationDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.SubmissionPhkResignationService.create(
      createSubmissionPhkResignationDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'short_nik', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query() query: FindAllSubmissionPhkResignationDto,
  ) {
    const { short_nik } = query;
    return this.SubmissionPhkResignationService.findAll(short_nik, page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.SubmissionPhkResignationService.findOne(id);
  }
}
