import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffboardingSubmissionInterviewDetail } from './entities/offboarding-submission-interview-detail.entity';
import { OffboardingSubmissionInterviewDetailController } from './offboarding-submission-interview-detail.controller';
import { OffboardingSubmissionInterviewDetailService } from './offboarding-submission-interview-detail.service';

@Module({
  imports: [TypeOrmModule.forFeature([OffboardingSubmissionInterviewDetail])],
  controllers: [OffboardingSubmissionInterviewDetailController],
  providers: [OffboardingSubmissionInterviewDetailService],
})
export class OffboardingSubmissionInterviewDetailModule {}
