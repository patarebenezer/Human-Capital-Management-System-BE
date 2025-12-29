import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubmissionPhkCourt } from './entities/submission-phk-criminal-court.entity';
import { SubmissionPhkCourtService } from './submission-phk-criminal-court.service';

@Module({
  imports: [TypeOrmModule.forFeature([SubmissionPhkCourt])],
  controllers: [],
  providers: [SubmissionPhkCourtService],
  exports: [SubmissionPhkCourtService],
})
export class SubmissionPhkCourtModule {}
