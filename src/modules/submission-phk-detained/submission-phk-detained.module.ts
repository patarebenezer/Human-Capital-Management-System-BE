import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubmissionPhkDetained } from './entities/submission-phk-detained.entity';
import { SubmissionPhkDetainedService } from './submission-phk-detained.service';

@Module({
  imports: [TypeOrmModule.forFeature([SubmissionPhkDetained])],
  controllers: [],
  providers: [SubmissionPhkDetainedService],
  exports: [SubmissionPhkDetainedService],
})
export class SubmissionPhkDetainedModule {}
