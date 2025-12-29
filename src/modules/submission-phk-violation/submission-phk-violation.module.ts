import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubmissionPhkViolation } from './entities/submission-phk-violation.entity';
import { SubmissionPhkViolationService } from './submission-phk-violation.service';

@Module({
  imports: [TypeOrmModule.forFeature([SubmissionPhkViolation])],
  controllers: [],
  providers: [SubmissionPhkViolationService],
  exports: [SubmissionPhkViolationService],
})
export class SubmissionPhkViolationModule {}
