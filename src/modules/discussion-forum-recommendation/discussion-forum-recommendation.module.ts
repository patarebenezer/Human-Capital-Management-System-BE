import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscussionForumModule } from '../discussion-forum/discussion-forum.module';
import { EmployeeModule } from '../employee/employee.module';
import { EthicsLhppModule } from '../ethics-lhpp/ethics-lhpp.module';
import { DiscussionForumRecommendationController } from './discussion-forum-recommendation.controller';
import { DiscussionForumRecommendationService } from './discussion-forum-recommendation.service';
import { ForumRecommendation } from './entities/forum-recommendation.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ForumRecommendation]),
    EmployeeModule,
    EthicsLhppModule,
    DiscussionForumModule,
  ],
  providers: [DiscussionForumRecommendationService],
  controllers: [DiscussionForumRecommendationController],
})
export class DiscussionForumRecommendationModule {}
