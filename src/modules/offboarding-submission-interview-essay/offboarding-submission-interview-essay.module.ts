import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffboardingSubmissionInterviewEssay } from './entities/offboarding-submission-interview-essay.entity';
import { OffboardingSubmissionInterviewEssayController } from './offboarding-submission-interview-essay.controller';
import { OffboardingSubmissionInterviewEssayService } from './offboarding-submission-interview-essay.service';

@Module({
  imports: [TypeOrmModule.forFeature([OffboardingSubmissionInterviewEssay])],
  controllers: [OffboardingSubmissionInterviewEssayController],
  providers: [OffboardingSubmissionInterviewEssayService],
})
export class OffboardingSubmissionInterviewEssayModule {}
