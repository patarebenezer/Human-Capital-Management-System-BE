import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorySubmissionPhk } from './entities/history-submission-phk.entity';
import { HistorySubmissionPhkService } from './history-submission-phk.service';

@Module({
  imports: [TypeOrmModule.forFeature([HistorySubmissionPhk])],
  controllers: [],
  providers: [HistorySubmissionPhkService],
  exports: [HistorySubmissionPhkService],
})
export class HistorySubmissionPhkModule {}
