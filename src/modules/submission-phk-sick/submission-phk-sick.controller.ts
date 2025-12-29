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
import { CreateSubmissionPhkSickDto } from './dto/create-submission-phk-sick.dto';
import { FindAllSubmissionPhkSickDto } from './dto/find-submission-phk-sick.dto';
import { SubmissionPhkSickService } from './submission-phk-sick.service';

@ApiTags('Submission Phk Resignation')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'submission-phk-sick',
})
export class SubmissionPhkSickController {
  constructor(
    private readonly SubmissionPhkSickService: SubmissionPhkSickService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createSubmissionPhkSickDto: CreateSubmissionPhkSickDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.SubmissionPhkSickService.create(
      createSubmissionPhkSickDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'short_nik', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query() query: FindAllSubmissionPhkSickDto,
  ) {
    const { short_nik } = query;
    return this.SubmissionPhkSickService.findAll(short_nik, page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.SubmissionPhkSickService.findOne(id);
  }
}
