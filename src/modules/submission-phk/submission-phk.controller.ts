import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  FileFieldsInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';
import {
  ApiBasicAuth,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { RoleHeaderGuard } from 'src/shared/guards/roles.guard';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { ICurrentUser } from 'src/shared/interface/current-user.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { imageFileFilter } from 'src/shared/utils/imageFileFilter';
import { HistorySubmissionPhkService } from '../history-submission-phk/history-submission-phk.service';
import { CreateSubmissionPhkSubmissionPhkCourtDto } from './dto/create-submission-phk-criminal-court.dto';
import { CreateSubmissionPhkSubmissionPhkDetainedDto } from './dto/create-submission-phk-criminal-detained.dto';
import { CreateSubmissionPhkSubmissionPhkDieDto } from './dto/create-submission-phk-die.dto';
import { CreateSubmissionPhkSubmissionPhkViolationDto } from './dto/create-submission-phk-violation.dto';
import { CreateSubmissionPhkDto } from './dto/create-submission-phk.dto';
import { FindApprovalSubmissionPhk } from './dto/find-approval-submission-phk.dto';
import { FindSubmissionPhkExitTrackingDto } from './dto/find-submission-phk-exit-process.dto';
import { FindAllSubmissionPhkDto } from './dto/find-submission-phk.dto';
import { SendSkPhkDto } from './dto/send-sk-phk.dto';
import { SendSuratPhkDto } from './dto/send-surat-phk.dto';
import { UpdateApprovalDto } from './dto/update-approval.dto';
import { HistorySubmissionPhkPresenter } from './presenter/history-submission-phk.presenter';
import { SubmissionPhkService } from './submission-phk.service';

@ApiTags('Submission Phk')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'submission-phk',
})
@UseGuards(RoleHeaderGuard)
export class SubmissionPhkController {
  constructor(
    private readonly SubmissionPhkService: SubmissionPhkService,
    private readonly historySubmissionPhkService: HistorySubmissionPhkService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body() createSubmissionPhkDto: CreateSubmissionPhkDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.SubmissionPhkService.create(createSubmissionPhkDto, agata);
  }

  @Post('submission-phk-die')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'dokumenAktaKematianFiles', maxCount: 1 },
        { name: 'skPhkFiles', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
        },
        fileFilter: imageFileFilter,
      },
    ),
  )
  @ApiConsumes('multipart/form-data')
  createSubmissionPhkDie(
    @Body() dto: CreateSubmissionPhkSubmissionPhkDieDto,
    @Agata() agata: AgataHeaders,
    @UploadedFiles()
    files: {
      dokumenAktaKematianFiles?: Express.Multer.File[];
      skPhkFiles?: Express.Multer.File[];
    },
  ) {
    return this.SubmissionPhkService.createSubmissionPhkDie(dto, agata, files);
  }

  @Post('submission-phk-court')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'skPhkFiles', maxCount: 1 },
        { name: 'indictmentLetterFiles', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
        },
        fileFilter: imageFileFilter,
      },
    ),
  )
  @ApiConsumes('multipart/form-data')
  createSubmissionPhkCourt(
    @Body() dto: CreateSubmissionPhkSubmissionPhkCourtDto,
    @Agata() agata: AgataHeaders,
    @UploadedFiles()
    files: {
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    return this.SubmissionPhkService.createSubmissionPhkCourt(
      dto,
      agata,
      files,
    );
  }

  @Post('submission-phk-detained')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'skPhkFiles', maxCount: 1 },
        { name: 'indictmentLetterFiles', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
        },
        fileFilter: imageFileFilter,
      },
    ),
  )
  @ApiConsumes('multipart/form-data')
  createSubmissionPhkDetained(
    @Body() dto: CreateSubmissionPhkSubmissionPhkDetainedDto,
    @Agata() agata: AgataHeaders,
    @UploadedFiles()
    files: {
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    return this.SubmissionPhkService.createSubmissionPhkDetained(
      dto,
      agata,
      files,
    );
  }

  @Post('submission-phk-violation')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'skPhkFiles', maxCount: 1 }], {
      limits: {
        fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
      },
      fileFilter: imageFileFilter,
    }),
  )
  @ApiConsumes('multipart/form-data')
  createSubmissionPhkViolation(
    @Body() dto: CreateSubmissionPhkSubmissionPhkViolationDto,
    @Agata() agata: AgataHeaders,
    @UploadedFiles()
    files: {
      skPhkFiles?: Express.Multer.File[];
    },
  ) {
    return this.SubmissionPhkService.createSubmissionPhkViolation(
      dto,
      agata,
      files,
    );
  }

  @Put(':id/submission-phk-die')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'dokumenAktaKematianFiles', maxCount: 1 },
        { name: 'skPhkFiles', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
        },
        fileFilter: imageFileFilter,
      },
    ),
  )
  @ApiConsumes('multipart/form-data')
  updateSubmissionPhkDie(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: CreateSubmissionPhkSubmissionPhkDieDto,
    @Agata() agata: AgataHeaders,
    @UploadedFiles()
    files: {
      dokumenAktaKematianFiles?: Express.Multer.File[];
      skPhkFiles?: Express.Multer.File[];
    },
  ) {
    return this.SubmissionPhkService.updateSubmissionPhkDie(
      id,
      dto,
      agata,
      files,
    );
  }

  @Put(':id/submission-phk-court')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'skPhkFiles', maxCount: 1 },
        { name: 'indictmentLetterFiles', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
        },
        fileFilter: imageFileFilter,
      },
    ),
  )
  @ApiConsumes('multipart/form-data')
  updateSubmissionPhkCourt(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: CreateSubmissionPhkSubmissionPhkCourtDto,
    @Agata() agata: AgataHeaders,
    @UploadedFiles()
    files: {
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    return this.SubmissionPhkService.updateSubmissionPhkCourt(
      id,
      dto,
      agata,
      files,
    );
  }

  @Put(':id/submission-phk-detained')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'skPhkFiles', maxCount: 1 },
      { name: 'indictmentLetterFiles', maxCount: 1 },
    ]),
  )
  @ApiConsumes('multipart/form-data')
  async updateSubmissionPhkDetained(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: CreateSubmissionPhkSubmissionPhkDetainedDto,
    @Agata() agata: AgataHeaders,
    @UploadedFiles()
    files: {
      skPhkFiles?: Express.Multer.File[];
      indictmentLetterFiles?: Express.Multer.File[];
    },
  ) {
    return this.SubmissionPhkService.updateSubmissionPhkDetained(
      id,
      dto,
      agata,
      files,
    );
  }

  @Put(':id/submission-phk-violation')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'skPhkFiles', maxCount: 1 }]))
  @ApiConsumes('multipart/form-data')
  async updateSubmissionPhkViolation(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: CreateSubmissionPhkSubmissionPhkViolationDto,
    @Agata() agata: AgataHeaders,
    @UploadedFiles()
    files: {
      skPhkFiles?: Express.Multer.File[];
    },
  ) {
    return this.SubmissionPhkService.updateSubmissionPhkViolation(
      id,
      dto,
      agata,
      files,
    );
  }

  @Post(':id/send-sk-phk')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'file', maxCount: 1 },
        { name: 'evidenceFile', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
        },
        fileFilter: imageFileFilter,
      },
    ),
  )
  @ApiConsumes('multipart/form-data')
  sendSkPhk(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Agata() agata: AgataHeaders,
    @Body() dto: SendSkPhkDto,
    @UploadedFiles()
    files: {
      file?: Express.Multer.File[];
      evidenceFile?: Express.Multer.File[];
    },
  ) {
    const skPhkFile = files?.file?.[0] || (null as any);
    const evidenceFile = files?.evidenceFile?.[0];
    return this.SubmissionPhkService.sendSkPhkFile(
      id,
      skPhkFile,
      dto,
      agata,
      evidenceFile,
    );
  }

  @Post(':id/send-surat-phk')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
      },
      fileFilter: imageFileFilter,
    }),
  )
  @ApiConsumes('multipart/form-data')
  sendSuratPhk(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Agata() agata: AgataHeaders,
    @Body() dto: SendSuratPhkDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.SubmissionPhkService.sendSuratPhkFile(id, file, dto, agata);
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'short_nik', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query() query: FindAllSubmissionPhkDto,
  ) {
    const { short_nik } = query;
    return this.SubmissionPhkService.findAll(short_nik, page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.SubmissionPhkService.findOne(id);
  }

  @Get('find/exit-tracking')
  @ResponseMessage(responseMessage.SUCCESS)
  findExitProcess(
    @Query() query: FindSubmissionPhkExitTrackingDto,
    @Agata() agata: AgataHeaders,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.SubmissionPhkService.findExitTracking(query, agata, user);
  }

  @Get('find/submission-phk-approval')
  @ResponseMessage(responseMessage.SUCCESS)
  findSubmissionPhkApproval(
    @Query() query: FindApprovalSubmissionPhk,
    @Agata() agata: AgataHeaders,
  ) {
    return this.SubmissionPhkService.findSubmissionPhkApproval(query, agata);
  }

  @Patch(':id/approval')
  @ResponseMessage(responseMessage.SUCCESS)
  submissionPhkAbsenApproval(
    @Agata() agata: AgataHeaders,
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateApprovalDto,
  ) {
    return this.SubmissionPhkService.submissionPhkApproval(
      id,
      dto.isApproved,
      dto.comment,
      agata,
    );
  }

  @Patch(':id/approval-surat-phk')
  @ResponseMessage(responseMessage.SUCCESS)
  submissionPhkAbsenApprovalSkPhk(
    @Agata() agata: AgataHeaders,
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateApprovalDto,
  ) {
    return this.SubmissionPhkService.submissionPhkApprovalSuratPhk(
      id,
      dto.isApproved,
      dto.comment,
      agata,
      dto.passphrase,
    );
  }

  @Get(':id')
  @ResponseMessage(responseMessage.SUCCESS)
  findDetail(
    @Agata() agata: AgataHeaders,
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    return this.SubmissionPhkService.findDetail(id, agata);
  }

  @Get(':id/history')
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiOperation({ summary: 'Get submission history' })
  async getSubmissionHistory(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    const result =
      HistorySubmissionPhkPresenter.mapToHistorySubmissionPhkPresenter(
        await this.historySubmissionPhkService.findBySubmissionPhkId(id),
      );
    return result;
  }

  @Get(':type/draft-setting')
  @ResponseMessage(responseMessage.SUCCESS)
  async findDraftSetting(@Param('type') type: string) {
    return await this.SubmissionPhkService.getDraftSettingByJenisPhk(type);
  }

  @Post('/confirmation-offboarding')
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiOperation({ summary: 'Set Confirmation Offboarding' })
  async setConfirmationOffboarding(
    @Body() body: { short_nik: string; submission_phk_id: string },
    @Agata() agata: AgataHeaders,
  ) {
    console.log('Set Confirmation Offboarding', body);
    return this.SubmissionPhkService.submitOffboarding(
      body.short_nik,
      body.submission_phk_id,
      agata,
    );
  }

  @Get(':short_nik/:submission_phk_type_code/approver')
  @ResponseMessage(responseMessage.SUCCESS)
  getLastApproverFromEmployeeShortNikAndSubmissionPhkTypeCode(
    @Agata() agata: AgataHeaders,
    @Param('short_nik') shortNik: string,
    @Param('submission_phk_type_code') submissionPhkTypeCode: string,
  ) {
    return this.SubmissionPhkService.getFinalApproverSubmissionPhk(
      shortNik,
      submissionPhkTypeCode,
      agata,
    );
  }
}
