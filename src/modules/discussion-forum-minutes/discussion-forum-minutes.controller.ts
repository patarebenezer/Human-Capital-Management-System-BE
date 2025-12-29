import {
  BadRequestException,
  Body,
  Controller,
  Param,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBasicAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { responseMessage } from 'src/shared/utils/constant';
import { imageFileFilter } from 'src/shared/utils/imageFileFilter';
import { DiscussionForumMinutesService } from './discussion-forum-minutes.service';
import { CreateMinutesDto } from './dto/create-minutes.dto';
import { UpdateMinutesDto } from './dto/update-minutes.dto';
import { ForumMinutes } from './entities/forum-minutes.entity';
import { CreateMinutesSchema } from './schema/create-minutes.schema';
@ApiTags('Discussion Forum Minutes')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'discussion-forum',
})
export class DiscussionForumMinutesController {
  constructor(
    private readonly forumMinutesService: DiscussionForumMinutesService,
  ) {}

  @Post(':forum_id/minutes')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
      },
      fileFilter: imageFileFilter,
    }),
  )
  @ApiBody({
    schema: CreateMinutesSchema,
  })
  @ApiConsumes('multipart/form-data')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  createMinutesForumEmployee(
    @UploadedFile() file: Express.Multer.File,
    @Param('forum_id') forum_id: string,
    @Body() createMinutesDto: CreateMinutesDto,
  ): Promise<ForumMinutes> {
    if (!isUUID(forum_id))
      throw new BadRequestException(
        `Invalid UUID format for Forum ID '${forum_id}'`,
      );
    return this.forumMinutesService.createMinutes(
      file,
      forum_id,
      createMinutesDto,
    );
  }

  @Put(':forum_id/minutes/:minutes_id')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
      },
      fileFilter: imageFileFilter,
    }),
  )
  @ApiBody({
    schema: CreateMinutesSchema,
  })
  @ApiConsumes('multipart/form-data')
  @ResponseMessage(responseMessage.SUCCESS)
  updateMinutesForumEmployee(
    @UploadedFile() file: Express.Multer.File,
    @Param('forum_id') forum_id: string,
    @Param('minutes_id') minutes_id: string,
    @Body() updateMinutesDto: UpdateMinutesDto,
  ): Promise<ForumMinutes> {
    if (!isUUID(forum_id))
      throw new BadRequestException(
        `Invalid UUID format for Forum ID '${forum_id}'`,
      );
    if (!isUUID(minutes_id))
      throw new BadRequestException(
        `Invalid UUID format for Employee ID '${minutes_id}'`,
      );
    return this.forumMinutesService.updateMinutes(
      file,
      forum_id,
      minutes_id,
      updateMinutesDto,
    );
  }
}
