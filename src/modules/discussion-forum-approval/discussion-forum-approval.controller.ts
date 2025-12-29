import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBasicAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { DiscussionForumApprovalService } from './discussion-forum-approval.service';
import { CreateDiscussionForumApprovalDto } from './dto/create-discussion-forum-approval.dto';
import { UpdateDiscussionForumApprovalDto } from './dto/update-discussion-forum-approval.dto';

@ApiTags('Discussion Forum Approval')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'discussion-forum-approval',
})
export class DiscussionForumApprovalController {
  constructor(
    private readonly discussionForumApprovalService: DiscussionForumApprovalService,
  ) {}

  @Post('workflow')
  @ApiBody({ type: CreateDiscussionForumApprovalDto })
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(@Body() dto: CreateDiscussionForumApprovalDto) {
    return this.discussionForumApprovalService.createApprovalWorkflow(dto);
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll() {
    return this.discussionForumApprovalService.findAll();
  }

  @Get(':id')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Param('id') id: string) {
    return this.discussionForumApprovalService.findOne(id);
  }

  @Get('forum/:forumId')
  @ResponseMessage(responseMessage.SUCCESS)
  findByForum(@Param('forumId') forumId: string) {
    return this.discussionForumApprovalService.findByForum(forumId);
  }

  @Get('forum/:forumId/status')
  @ResponseMessage(responseMessage.SUCCESS)
  getApprovalWorkflowStatus(
    @Param('forumId') forumId: string,
    @Agata() agata: AgataHeaders,
  ) {
    return this.discussionForumApprovalService.getApprovalWorkflowStatus(
      forumId,
      agata,
    );
  }

  @Patch(':id/status')
  @ApiBody({ type: UpdateDiscussionForumApprovalDto })
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateDiscussionForumApprovalDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.discussionForumApprovalService.updateStatus(id, dto, agata);
  }

  @Delete(':id')
  @ResponseMessage(responseMessage.SUCCESS)
  remove(@Param('id') id: string) {
    return this.discussionForumApprovalService.remove(id);
  }
}
