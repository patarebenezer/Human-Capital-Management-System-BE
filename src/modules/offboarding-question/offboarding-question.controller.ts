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
import { CreateOffboardingQuestionDto } from './dto/create-offboarding-question.dto';
import { UpdateOffboardingQuestionDto } from './dto/update-offboarding-question.dto';
import { OffBoardingQuestionService } from './offboarding-question.service';

@ApiTags('Offboarding Question')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-question',
})
export class OffBoardingQuestionController {
  constructor(
    private readonly offboardingquestionService: OffBoardingQuestionService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body() createOffboardingQuestionDto: CreateOffboardingQuestionDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.offboardingquestionService.create(
      createOffboardingQuestionDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'type', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query('type') type?: string,
  ) {
    return this.offboardingquestionService.findAll(type, page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingquestionService.findOne(id);
  }

  @Put()
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(
    @Query('uuid') id: string,
    @Body() updateOffboardingQuestionDto: UpdateOffboardingQuestionDto,
    @Agata() agata: AgataHeaders,
  ) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingquestionService.update(
      id,
      updateOffboardingQuestionDto,
      agata,
    );
  }

  @Delete()
  @ResponseMessage(responseMessage.SUCCESS_DELETE)
  remove(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingquestionService.remove(id);
  }
}
