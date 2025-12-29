import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubmissionPhkDie } from './entities/submission-phk-die.entity';
import { SubmissionPhkDieService } from './submission-phk-die.service';

@Module({
  imports: [TypeOrmModule.forFeature([SubmissionPhkDie])],
  controllers: [],
  providers: [SubmissionPhkDieService],
  exports: [SubmissionPhkDieService],
})
export class SubmissionPhkDieModule {}
