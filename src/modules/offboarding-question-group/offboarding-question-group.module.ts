import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffBoardingQuestionGroup } from './entities/offboarding-question-group.entity';
import { OffBoardingQuestionGroupController } from './offboarding-question-group.controller';
import { OffBoardingQuestionGroupService } from './offboarding-question-group.service';

@Module({
  imports: [TypeOrmModule.forFeature([OffBoardingQuestionGroup])],
  controllers: [OffBoardingQuestionGroupController],
  providers: [OffBoardingQuestionGroupService],
})
export class OffBoardingQuestionGroupModule {}
