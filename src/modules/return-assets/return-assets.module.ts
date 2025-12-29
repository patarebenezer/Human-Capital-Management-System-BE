import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { returnAssetsConfig } from 'src/config/return-assets.config';
import { Employee } from '../employee/entities/employee.entity';
import { HcEmployeeModule } from '../hc-employee/hc-employee.module';
import { OffboardingTaskReturnAssets } from '../offboarding-task-return-assets/entities/offboarding-task-return-assets.entity';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import { ReturnAssetsController } from './return-assets.controller';
import { ReturnAssetsService } from './return-assets.service';

@Module({
  imports: [
    HttpModule.register(returnAssetsConfig),
    TypeOrmModule.forFeature([
      Employee,
      SubmissionPhk,
      OffboardingTaskReturnAssets,
    ]),
    HcEmployeeModule,
  ],
  controllers: [ReturnAssetsController],
  providers: [ReturnAssetsService],
  exports: [ReturnAssetsService],
})
export class ReturnAssetsModule {}
