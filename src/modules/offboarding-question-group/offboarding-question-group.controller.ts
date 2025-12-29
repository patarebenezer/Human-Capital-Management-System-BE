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
import { CreateOffboardingQuestionGroupDto } from './dto/create-offboarding-question-group.dto';
import { UpdateOffboardingQuestionGroupDto } from './dto/update-offboarding-question-group.dto';
import { OffBoardingQuestionGroupService } from './offboarding-question-group.service';

@ApiTags('Offboarding Question Group')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-question-group',
})
export class OffBoardingQuestionGroupController {
  constructor(
    private readonly offboardingquestiongroupService: OffBoardingQuestionGroupService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createOffboardingQuestionGroupDto: CreateOffboardingQuestionGroupDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.offboardingquestiongroupService.create(
      createOffboardingQuestionGroupDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'name', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query('name') name?: string,
  ) {
    return this.offboardingquestiongroupService.findAll(name, page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingquestiongroupService.findOne(id);
  }

  @Put()
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(
    @Query('uuid') id: string,
    @Body()
    updateOffboardingQuestionGroupDto: UpdateOffboardingQuestionGroupDto,
    @Agata() agata: AgataHeaders,
  ) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingquestiongroupService.update(
      id,
      updateOffboardingQuestionGroupDto,
      agata,
    );
  }

  @Delete()
  @ResponseMessage(responseMessage.SUCCESS_DELETE)
  remove(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.offboardingquestiongroupService.remove(id);
  }
}
