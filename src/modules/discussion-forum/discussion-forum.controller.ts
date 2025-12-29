import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBasicAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { RoleHeaderGuard } from 'src/shared/guards/roles.guard';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { ICurrentUser } from 'src/shared/interface/current-user.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { imageFileFilter } from 'src/shared/utils/imageFileFilter';
import { DiscussionForumService } from './discussion-forum.service';
import { ChangeForumLevelDto } from './dto/change-forum-level.dto';
import { CreateDiscussionForumDto } from './dto/create-discussion-forum.dto';
import { FindAllDiscussionForumDto } from './dto/find-discussion-forum.dto';
import { DiscussionForum } from './entities/discussion-forum.entity';
import { CreateForumSchema } from './shema/create-discussion-forum.schema';

@ApiTags('Discussion Forum')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'discussion-forum',
})
@UseGuards(RoleHeaderGuard)
export class DiscussionForumController {
  constructor(
    private readonly discussionForumService: DiscussionForumService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
      },
      fileFilter: imageFileFilter,
    }),
  )
  @ApiBody({
    schema: CreateForumSchema,
  })
  @ApiConsumes('multipart/form-data')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @UploadedFile() file: Express.Multer.File,
    @Body() createDiscussionForumDto: CreateDiscussionForumDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.discussionForumService.create(
      file,
      createDiscussionForumDto,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(
    @Query() query: FindAllDiscussionForumDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.discussionForumService.findAll(query, user);
  }

  @Get('members')
  @ResponseMessage(responseMessage.SUCCESS)
  findMembers(
    @Query('lhpp_ids') lhpp_ids: string,
    @Agata() agata: AgataHeaders,
  ) {
    const lhppIds = Array.isArray(lhpp_ids)
      ? lhpp_ids
      : (lhpp_ids?.split(',').map((v) => v.trim()) ?? []);
    for (const lhppId of lhppIds) {
      if (!isUUID(lhppId))
        throw new BadRequestException(`Invalid UUID format for ID '${lhppId}'`);
    }
    return this.discussionForumService.findMembersByLhppIds(lhppIds, agata);
  }

  @Get(':id')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Param('id') id: string): Promise<DiscussionForum> {
    if (!isUUID(id)) throw new BadRequestException('Invalid UUID format');
    return this.discussionForumService.findOneById(id);
  }

  @Get(':id/lhpps/:lhpp_id/employees/:employee_id')
  @ResponseMessage(responseMessage.SUCCESS)
  findDetailEmployee(
    @Param('id') id: string,
    @Param('lhpp_id') lhpp_id: string,
    @Param('employee_id') employee_id: string,
  ): Promise<DiscussionForum> {
    if (!isUUID(id))
      throw new BadRequestException(`Invalid UUID format for Forum ID '${id}'`);
    if (!isUUID(lhpp_id))
      throw new BadRequestException(
        `Invalid UUID format for LHPP ID '${lhpp_id}'`,
      );
    if (!isUUID(employee_id))
      throw new BadRequestException(
        `Invalid UUID format for Employee ID '${employee_id}'`,
      );
    return this.discussionForumService.findDetailEmployee(
      id,
      lhpp_id,
      employee_id,
    );
  }

  @Patch(':id/level')
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  changeForumLevel(
    @Param('id') id: string,
    @Body() changeForumLevelDto: ChangeForumLevelDto,
  ) {
    return this.discussionForumService.changeForumLevel(
      id,
      changeForumLevelDto,
    );
  }

  @Put(':id')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
      },
      fileFilter: imageFileFilter,
    }),
  )
  @ApiBody({
    schema: CreateForumSchema,
  })
  @ApiConsumes('multipart/form-data')
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  update(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() createDiscussionForumDto: CreateDiscussionForumDto,
    @Agata() agata: AgataHeaders,
  ) {
    if (!isUUID(id))
      throw new BadRequestException(`Invalid UUID format for Forum ID '${id}'`);
    return this.discussionForumService.update(
      id,
      file,
      createDiscussionForumDto,
      agata,
    );
  }
}
