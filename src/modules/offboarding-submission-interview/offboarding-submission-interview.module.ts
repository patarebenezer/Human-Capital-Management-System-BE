import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffboardingSubmissionInterview } from './entities/offboarding-submission-interview.entity';
import { OffboardingSubmissionInterviewController } from './offboarding-submission-interview.controller';
import { OffboardingSubmissionInterviewService } from './offboarding-submission-interview.service';

@Module({
  imports: [TypeOrmModule.forFeature([OffboardingSubmissionInterview])],
  controllers: [OffboardingSubmissionInterviewController],
  providers: [OffboardingSubmissionInterviewService],
})
export class OffboardingSubmissionInterviewModule {}
