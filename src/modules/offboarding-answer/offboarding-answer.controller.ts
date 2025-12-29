import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBasicAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { validate as isUUID } from 'uuid';
import { CreateOffboardingAnswerDto } from './dto/create-offboarding-answer.dto';
import { UpdateOffboardingAnswerDto } from './dto/update-offboarding-answer.dto';
import { OffBoardingAnswerService } from './offboarding-answer.service';

@ApiTags('Offboarding Answer')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-answer',
})
export class OffBoardingAnswerController {
  constructor(
    private readonly offboardingAnswerService: OffBoardingAnswerService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body() createOffboardingAnswerDto: CreateOffboardingAnswerDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.offboardingAnswerService.create(
      createOffboardingAnswerDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'answer', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query('answer') answer?: string,
  ) {
    return this.offboardingAnswerService.findAll(answer, page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingAnswerService.findOne(id);
  }

  @Put()
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(
    @Query('uuid') id: string,
    @Body() updateOffboardingAnswerDto: UpdateOffboardingAnswerDto,
    @Agata() agata: AgataHeaders,
  ) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingAnswerService.update(
      id,
      updateOffboardingAnswerDto,
      agata,
    );
  }

  @Delete()
  @ResponseMessage(responseMessage.SUCCESS_DELETE)
  remove(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingAnswerService.remove(id);
  }
}
