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
import { CreateOffboardingTaskReturnAssetsDto } from './dto/create-offboarding-task-return-assets.dto';
import { FindAllOffboardingTaskReturnAssetsDto } from './dto/find-offboarding-task-return-assets.dto';
import { OffboardingTaskReturnAssetsService } from './offboarding-task-return-assets.service';

@ApiTags('Offboarding Task Return Assets')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-task-return-assets',
})
export class OffboardingTaskReturnAssetsController {
  constructor(
    private readonly OffboardingTaskReturnAssetsService: OffboardingTaskReturnAssetsService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createOffboardingTaskReturnAssetsDto: CreateOffboardingTaskReturnAssetsDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.OffboardingTaskReturnAssetsService.create(
      createOffboardingTaskReturnAssetsDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'short_nik', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query() query: FindAllOffboardingTaskReturnAssetsDto,
  ) {
    const { short_nik } = query;
    return this.OffboardingTaskReturnAssetsService.findAll(
      short_nik,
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
    return this.OffboardingTaskReturnAssetsService.findOne(id);
  }
}
