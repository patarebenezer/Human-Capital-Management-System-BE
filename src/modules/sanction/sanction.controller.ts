import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiBasicAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { IPaginationMeta } from 'nestjs-typeorm-paginate';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { RoleHeaderGuard } from 'src/shared/guards/roles.guard';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { ICurrentUser } from 'src/shared/interface/current-user.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { imageFileFilter } from 'src/shared/utils/imageFileFilter';
import { ChangeStatusSanctionDto } from './dto/change-status-sanction.dto';
import { CreateSanctionDto } from './dto/create-sanction.dto';
import { FindSanctionDto } from './dto/find-sanction.dto';
import { ReleaseSanctionDto } from './dto/release-sanction.dto';
import { SubmitSanctionDto } from './dto/submit-sanction.dto';
import { Sanction } from './entities/sanction.entity';
import { SanctionService } from './sanction.service';
import { ReleaseSanctionSchema } from './schema/release-sanctions.schema';
import { SubmitSanctionSchema } from './schema/submit-sanction.schema';
import { SanctionDocumentType } from './type/sanction-document.type';

@ApiTags('Sanctions')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'sanctions',
})
@UseGuards(RoleHeaderGuard)
export class SanctionController {
  constructor(private readonly sanctionService: SanctionService) {}

  @Post()
  @ApiBody({ type: CreateSanctionDto })
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(@Body() createSanctionDto: CreateSanctionDto): Promise<Sanction> {
    return this.sanctionService.create(createSanctionDto);
  }

  @Post(':id/submit')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        {
          name: 'file_sanction',
          maxCount: 1,
        },
        { name: 'file_company_loss', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
        },
        fileFilter: imageFileFilter,
      },
    ),
  )
  @ApiBody({ schema: SubmitSanctionSchema })
  @ApiConsumes('multipart/form-data')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  submit(
    @UploadedFiles() files: SanctionDocumentType,
    @Param('id') id: string,
    @Body() submitSanctionDto: SubmitSanctionDto,
    @Agata() agata: AgataHeaders,
  ): Promise<Sanction> {
    if (!isUUID(id)) {
      throw new BadRequestException('ID must be a valid UUID format');
    }
    return this.sanctionService.createApprovals(
      id,
      submitSanctionDto,
      files,
      agata,
    );
  }

  @Post(':id/resubmit')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'file_sanction', maxCount: 1 },
        { name: 'file_company_loss', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
        },
        fileFilter: imageFileFilter,
      },
    ),
  )
  @ApiBody({ schema: SubmitSanctionSchema })
  @ApiConsumes('multipart/form-data')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  resubmit(
    @Param('id') id: string,
    @UploadedFiles() files: SanctionDocumentType,
    @Body() submitSanctionDto: SubmitSanctionDto,
    @Agata() agata: AgataHeaders,
  ): Promise<Sanction> {
    if (!isUUID(id)) {
      throw new BadRequestException('ID must be a valid UUID format');
    }
    return this.sanctionService.createApprovals(
      id,
      submitSanctionDto,
      files,
      agata,
      true,
    );
  }

  @Post(':id/release')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        {
          name: 'file_sanction',
          maxCount: 1,
        },
        { name: 'file_company_loss', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
        },
        fileFilter: imageFileFilter,
      },
    ),
  )
  @ApiBody({ schema: ReleaseSanctionSchema })
  @ApiConsumes('multipart/form-data')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  release(
    @Param('id') id: string,
    @UploadedFiles() files: SanctionDocumentType,
    @Body() releaseSanctionDto: ReleaseSanctionDto,
  ): Promise<Sanction> {
    if (!isUUID(id)) {
      throw new BadRequestException('ID must be a valid UUID format');
    }
    return this.sanctionService.release(id, releaseSanctionDto, files);
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(
    @Query() query: FindSanctionDto,
    @CurrentUser() user: ICurrentUser,
  ): Promise<{ items: Sanction[]; meta: IPaginationMeta }> {
    return this.sanctionService.findAll(query, user);
  }

  @Get(':id')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Param('id') id: string): Promise<Sanction> {
    return this.sanctionService.findOne(id);
  }

  @Patch(':id/status')
  @ApiBody({ type: ChangeStatusSanctionDto })
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  changeStatusSanction(
    @Param('id') id: string,
    @Body() dto: ChangeStatusSanctionDto,
  ): Promise<Sanction> {
    return this.sanctionService.changeStatusSanction(id, dto);
  }
}
