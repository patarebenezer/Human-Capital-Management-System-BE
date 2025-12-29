import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscussionForumApprovalModule } from '../discussion-forum-approval/discussion-forum-approval.module';
import { DiscussionForumModule } from '../discussion-forum/discussion-forum.module';
import { EmployeeModule } from '../employee/employee.module';
import { EthicsLhppModule } from '../ethics-lhpp/ethics-lhpp.module';
import { SettingModule } from '../settings/setting.module';
import { DiscussionForumMinutesController } from './discussion-forum-minutes.controller';
import { DiscussionForumMinutesService } from './discussion-forum-minutes.service';
import { ForumMinutes } from './entities/forum-minutes.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ForumMinutes]),
    EmployeeModule,
    EthicsLhppModule,
    DiscussionForumModule,
    DiscussionForumApprovalModule,
    SettingModule,
  ],
  providers: [DiscussionForumMinutesService],
  controllers: [DiscussionForumMinutesController],
})
export class DiscussionForumMinutesModule {}
