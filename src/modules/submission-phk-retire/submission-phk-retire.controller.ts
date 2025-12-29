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
import { CreateSubmissionPhkRetireDto } from './dto/create-submission-phk-retire.dto';
import { FindAllSubmissionPhkRetireDto } from './dto/find-submission-phk-retire.dto';
import { SubmissionPhkRetireService } from './submission-phk-retire.service';

@ApiTags('Submission Phk Retire')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'submission-phk-retire',
})
export class SubmissionPhkRetireController {
  constructor(
    private readonly SubmissionPhkRetireService: SubmissionPhkRetireService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createSubmissionPhkRetireDto: CreateSubmissionPhkRetireDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.SubmissionPhkRetireService.create(
      createSubmissionPhkRetireDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'short_nik', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query() query: FindAllSubmissionPhkRetireDto,
  ) {
    const { short_nik } = query;
    return this.SubmissionPhkRetireService.findAll(short_nik, page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.SubmissionPhkRetireService.findOne(id);
  }
}
