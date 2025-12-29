import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeModule } from '../employee/employee.module';
import { EthicsLhppModule } from '../ethics-lhpp/ethics-lhpp.module';
import { HcEmployeeModule } from '../hc-employee/hc-employee.module';
import { SettingModule } from '../settings/setting.module';
import { DiscussionForumController } from './discussion-forum.controller';
import { DiscussionForumService } from './discussion-forum.service';
import { DiscussionForum } from './entities/discussion-forum.entity';
import { ForumEmployeeStatus } from './entities/forum-employee-status.entity';
import { ForumMembers } from './entities/forum-members.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DiscussionForum,
      ForumMembers,
      ForumEmployeeStatus,
    ]),
    EmployeeModule,
    EthicsLhppModule,
    forwardRef(() => HcEmployeeModule),
    SettingModule,
  ],
  controllers: [DiscussionForumController],
  providers: [DiscussionForumService],
  exports: [DiscussionForumService],
})
export class DiscussionForumModule {}
