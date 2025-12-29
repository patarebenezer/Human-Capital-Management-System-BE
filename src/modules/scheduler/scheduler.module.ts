import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { EmployeeAbsenModule } from '../employee-absen/employee-absen.module';
import { SettingModule } from '../settings/setting.module';
import { SubmissionPhkAbsenModule } from '../submission-phk-absen/submission-phk-absen.module';
import { SyncAbsensiProvider } from './providers/sync-absensi.provider';
import { SchedulerController } from './scheduler.controller';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    EmployeeAbsenModule,
    SubmissionPhkAbsenModule,
    SettingModule,
  ],
  controllers: [SchedulerController],
  providers: [SyncAbsensiProvider],
})
export class SchedulerModule {}
