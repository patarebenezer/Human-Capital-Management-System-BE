import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ForumApprovalHistoryService } from './discussion-forum-approval-history.service';
import { DiscussionForumApprovalHistory } from './entities/discussion-forum-approval-history.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DiscussionForumApprovalHistory])],
  providers: [ForumApprovalHistoryService],
  exports: [ForumApprovalHistoryService],
})
export class DiscussionForumApprovalHistoryModule {}
