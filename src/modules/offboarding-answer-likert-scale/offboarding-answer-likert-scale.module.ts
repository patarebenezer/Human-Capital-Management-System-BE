import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffBoardingAnswerLikertScale } from './entities/offboarding-answer-likert-scale.entity';
import { OffBoardingAnswerLikertScaleController } from './offboarding-answer-likert-scale.controller';
import { OffBoardingAnswerLikertScaleService } from './offboarding-answer-likert-scale.service';

@Module({
  imports: [TypeOrmModule.forFeature([OffBoardingAnswerLikertScale])],
  controllers: [OffBoardingAnswerLikertScaleController],
  providers: [OffBoardingAnswerLikertScaleService],
})
export class OffBoardingAnswerLikertScaleModule {}
