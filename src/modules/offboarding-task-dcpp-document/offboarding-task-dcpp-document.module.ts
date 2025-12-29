import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import { OffboardingTaskDcppDocument } from './entities/offboarding-task-dcpp-document.entity';
import { OffboardingTaskDcppDocumentController } from './offboarding-task-dcpp-document.controller';
import { OffboardingTaskDcppDocumentService } from './offboarding-task-dcpp-document.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([OffboardingTaskDcppDocument, SubmissionPhk]),
  ],
  controllers: [OffboardingTaskDcppDocumentController],
  providers: [OffboardingTaskDcppDocumentService],
  exports: [OffboardingTaskDcppDocumentService],
})
export class OffboardingTaskDcppDocumentModule {}
