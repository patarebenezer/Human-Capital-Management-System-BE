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
import { CreateOffboardingAnswerLikertScaleDto } from './dto/create-offboarding-answer-likert-scale.dto';
import { UpdateOffboardingAnswerLikertScaleDto } from './dto/update-offboarding-answer-likert-scale.dto';
import { OffBoardingAnswerLikertScaleService } from './offboarding-answer-likert-scale.service';

@ApiTags('Offboarding Answer Likert Scale')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-answer-likert-scale',
})
export class OffBoardingAnswerLikertScaleController {
  constructor(
    private readonly offboardingAnswerLikertScaleService: OffBoardingAnswerLikertScaleService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createOffboardingAnswerLikertScaleDto: CreateOffboardingAnswerLikertScaleDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.offboardingAnswerLikertScaleService.create(
      createOffboardingAnswerLikertScaleDto,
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
    return this.offboardingAnswerLikertScaleService.findAll(
      answer,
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
    return this.offboardingAnswerLikertScaleService.findOne(id);
  }

  @Put()
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(
    @Query('uuid') id: string,
    @Body()
    updateOffboardingAnswerLikertScaleDto: UpdateOffboardingAnswerLikertScaleDto,
    @Agata() agata: AgataHeaders,
  ) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingAnswerLikertScaleService.update(
      id,
      updateOffboardingAnswerLikertScaleDto,
      agata,
    );
  }

  @Delete()
  @ResponseMessage(responseMessage.SUCCESS_DELETE)
  remove(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingAnswerLikertScaleService.remove(id);
  }
}
