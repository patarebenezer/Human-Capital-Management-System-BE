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
import { CreateOffboardingQuestionLikertScaleDto } from './dto/create-offboarding-question-likert-scale.dto';
import { UpdateOffboardingQuestionLikertScaleDto } from './dto/update-offboarding-question-likert-scale.dto';
import { OffBoardingQuestionLikertScaleService } from './offboarding-question-likert-scale.service';

@ApiTags('Offboarding Question Likert Scale')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-question-likert-scale',
})
export class OffBoardingQuestionLikertScaleController {
  constructor(
    private readonly offboardingquestionLikertScaleService: OffBoardingQuestionLikertScaleService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createOffboardingQuestionLikertScaleDto: CreateOffboardingQuestionLikertScaleDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.offboardingquestionLikertScaleService.create(
      createOffboardingQuestionLikertScaleDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'question', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query('question') question?: string,
  ) {
    return this.offboardingquestionLikertScaleService.findAll(
      question,
      page,
      limit,
    );
  }

  @Get('find')
  // @ApiQuery({ name: 'id', required: true, type: String, description: 'UUID value' })
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingquestionLikertScaleService.findOne(id);
  }

  @Put()
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(
    @Query('uuid') id: string,
    @Body()
    updateOffboardingQuestionLikertScaleDto: UpdateOffboardingQuestionLikertScaleDto,
    @Agata() agata: AgataHeaders,
  ) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingquestionLikertScaleService.update(
      id,
      updateOffboardingQuestionLikertScaleDto,
      agata,
    );
  }

  @Delete()
  @ResponseMessage(responseMessage.SUCCESS_DELETE)
  remove(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingquestionLikertScaleService.remove(id);
  }
}
