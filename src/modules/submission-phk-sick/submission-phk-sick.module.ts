import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubmissionPhkSick } from './entities/submission-phk-sick.entity';
import { SubmissionPhkSickController } from './submission-phk-sick.controller';
import { SubmissionPhkSickService } from './submission-phk-sick.service';

@Module({
  imports: [TypeOrmModule.forFeature([SubmissionPhkSick])],
  controllers: [SubmissionPhkSickController],
  providers: [SubmissionPhkSickService],
  exports: [SubmissionPhkSickService],
})
export class SubmissionPhkSickModule {}
