import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffBoardingAnswer } from './entities/offboarding-answer.entity';
import { OffBoardingAnswerController } from './offboarding-answer.controller';
import { OffBoardingAnswerService } from './offboarding-answer.service';

@Module({
  imports: [TypeOrmModule.forFeature([OffBoardingAnswer])],
  controllers: [OffBoardingAnswerController],
  providers: [OffBoardingAnswerService],
})
export class OffBoardingAnswerModule {}
