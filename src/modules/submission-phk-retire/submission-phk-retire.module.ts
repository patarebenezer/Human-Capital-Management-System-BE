import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubmissionPhkRetire } from './entities/submission-phk-retire.entity';
import { SubmissionPhkRetireController } from './submission-phk-retire.controller';
import { SubmissionPhkRetireService } from './submission-phk-retire.service';

@Module({
  imports: [TypeOrmModule.forFeature([SubmissionPhkRetire])],
  controllers: [SubmissionPhkRetireController],
  providers: [SubmissionPhkRetireService],
  exports: [SubmissionPhkRetireService],
})
export class SubmissionPhkRetireModule {}
