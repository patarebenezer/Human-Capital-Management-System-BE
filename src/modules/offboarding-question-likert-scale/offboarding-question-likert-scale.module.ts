import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffBoardingQuestionLikertScale } from './entities/offboarding-question-likert-scale.entity';
import { OffBoardingQuestionLikertScaleController } from './offboarding-question-likert-scale.controller';
import { OffBoardingQuestionLikertScaleService } from './offboarding-question-likert-scale.service';

@Module({
  imports: [TypeOrmModule.forFeature([OffBoardingQuestionLikertScale])],
  controllers: [OffBoardingQuestionLikertScaleController],
  providers: [OffBoardingQuestionLikertScaleService],
})
export class OffBoardingQuestionLikertScaleModule {}
