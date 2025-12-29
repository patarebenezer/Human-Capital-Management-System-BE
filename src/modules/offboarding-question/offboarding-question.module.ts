import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffBoardingQuestion } from './entities/offboarding-question.entity';
import { OffBoardingQuestionController } from './offboarding-question.controller';
import { OffBoardingQuestionService } from './offboarding-question.service';

@Module({
  imports: [TypeOrmModule.forFeature([OffBoardingQuestion])],
  controllers: [OffBoardingQuestionController],
  providers: [OffBoardingQuestionService],
})
export class OffBoardingQuestionModule {}
