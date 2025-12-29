import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBasicAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { imageFileFilter } from 'src/shared/utils/imageFileFilter';
import { FindCallLetterAbsenDto } from './dto/find-call-letter-absen.dto';
import { FindSubmissionPhkAbsenDto } from './dto/find-submission-phk-absen.dto';
import { SubmissionPhkAbsenFileDto } from './dto/submission-phk-absen-file.dto';
import { SubmissionPhkAbsenService } from './submission-phk-absen.service';

@ApiTags('Submission PHK Absen')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'submission-phk-absen',
})
export class SubmissionPhkAbsenController {
  constructor(
    private readonly submissionPhkAbsenService: SubmissionPhkAbsenService,
  ) {}

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  find(
    @Agata() agata: AgataHeaders,
    @Query() query: FindSubmissionPhkAbsenDto,
  ) {
    query.leaderShortNik = agata.userId;
    return this.submissionPhkAbsenService.findAll(query, agata);
  }

  @Get(':short_nik')
  @ResponseMessage(responseMessage.SUCCESS)
  getByNik(@Param('short_nik') nik: string) {
    return this.submissionPhkAbsenService.findOneByShortNik(nik);
  }

  @Patch(':id/send')
  @ResponseMessage(responseMessage.SUCCESS)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
      },
      fileFilter: imageFileFilter,
    }),
  )
  @ApiConsumes('multipart/form-data')
  update(
    @Agata() agata: AgataHeaders,
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @UploadedFile()
    file: Express.Multer.File,
    @Body() _body: SubmissionPhkAbsenFileDto,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    return this.submissionPhkAbsenService.sendSubmissionPhkAbsenToEmployee(
      id,
      file,
      agata,
    );
  }

  @Delete(':id')
  @ResponseMessage(responseMessage.SUCCESS)
  delete(
    @Agata() agata: AgataHeaders,
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    return this.submissionPhkAbsenService.remove(id, agata);
  }

  @Post('call-latter-absen/by-submission-phk')
  @ResponseMessage(responseMessage.SUCCESS)
  findCallLatterAbsen(@Body() dto: FindCallLetterAbsenDto) {
    return this.submissionPhkAbsenService.findCallLatterAbsen(dto);
  }
}
