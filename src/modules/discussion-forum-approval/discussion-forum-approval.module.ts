import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscussionForumApprovalHistoryModule } from '../discussion-forum-approval-history/discussion-forum-approval-history.module';
import { DiscussionForumModule } from '../discussion-forum/discussion-forum.module';
import { DiscussionForum } from '../discussion-forum/entities/discussion-forum.entity';
import { ForumMembers } from '../discussion-forum/entities/forum-members.entity';
import { EmployeeModule } from '../employee/employee.module';
import { Employee } from '../employee/entities/employee.entity';
import { EthicsLhpp } from '../ethics-lhpp/entities/ethics-lhpp.entity';
import { EthicsLhppModule } from '../ethics-lhpp/ethics-lhpp.module';
import { SanctionModule } from '../sanction/sanction.module';
import { DiscussionForumApprovalController } from './discussion-forum-approval.controller';
import { DiscussionForumApprovalService } from './discussion-forum-approval.service';
import { DiscussionForumApproval } from './entities/discussion-forum-approval.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DiscussionForumApproval,
      ForumMembers,
      DiscussionForum,
      EthicsLhpp,
      Employee,
    ]),
    SanctionModule,
    DiscussionForumModule,
    EmployeeModule,
    EthicsLhppModule,
    DiscussionForumApprovalHistoryModule,
  ],
  exports: [DiscussionForumApprovalService],
  controllers: [DiscussionForumApprovalController],
  providers: [DiscussionForumApprovalService],
})
export class DiscussionForumApprovalModule {}
