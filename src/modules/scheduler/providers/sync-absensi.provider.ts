import { BadRequestException, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EmployeeAbsenService } from 'src/modules/employee-absen/employee-absen.service';
import { SettingService } from 'src/modules/settings/setting.service';
import { SubmissionPhkAbsen } from 'src/modules/submission-phk-absen/entities/submission-phk-absen.entity';
import { SubmissionPhkAbsenService } from 'src/modules/submission-phk-absen/submission-phk-absen.service';
import {
  SettingKeyEnum,
  SubmissionPhkAbsenStageEnum,
  SubmissionPhkAbsenStatusEnum,
} from 'src/shared/utils/enum';
import { EmployeeAbsen } from '../../employee-absen/entities/employee-absen.entity';

@Injectable()
export class SyncAbsensiProvider {
  constructor(
    private readonly tempAbsensiService: EmployeeAbsenService,
    private readonly callLetterService: SubmissionPhkAbsenService,
    private readonly settingService: SettingService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async syncAbsensi() {
    const absentCountStage1 = await this.settingService.findOneByKey(
      SettingKeyEnum.ABSENT_COUNT_STAGE_1,
    );
    const absentCountStage2 = await this.settingService.findOneByKey(
      SettingKeyEnum.ABSENT_COUNT_STAGE_2,
    );
    const absentCountPhkSubmission = await this.settingService.findOneByKey(
      SettingKeyEnum.ABSENT_COUNT_PENGAJUAN_SURAT_PHK,
    );

    if (!absentCountStage1 || !absentCountStage2 || !absentCountPhkSubmission) {
      throw new BadRequestException('Setting not found');
    }

    if (
      isNaN(+absentCountStage1.value) ||
      isNaN(+absentCountStage2.value) ||
      isNaN(+absentCountPhkSubmission.value)
    ) {
      throw new BadRequestException('Setting value is not a number');
    }

    const tempAbsensi = await this.tempAbsensiService.findAll({
      isSync: false,
    });
    for (const temp of tempAbsensi) {
      const callLetter = await this.callLetterService.findOneByShortNik(
        temp.shortNik,
      );

      await this.updateAbsentCount(
        temp,
        callLetter,
        +absentCountStage1.value,
        +absentCountStage2.value,
        +absentCountPhkSubmission.value,
      );
    }

    await this.tempAbsensiService.updateAllIsSync(
      tempAbsensi.map((temp) => temp.id),
      true,
    );
  }

  private async updateAbsentCount(
    temp: EmployeeAbsen,
    callLetter: SubmissionPhkAbsen,
    absentCountStage1: number,
    absentCountStage2: number,
    absentCountPhkSubmission: number,
  ) {
    if (!callLetter) {
      if (temp.totalAbsen >= absentCountStage1) {
        await this.callLetterService.create({
          absentCount: temp.totalAbsen,
          shortNik: temp.shortNik,
          leaderShortNik: temp.leaderCode,
          email: temp.email,
          name: temp.name,
        });
      }
    } else if (
      callLetter.callStage == SubmissionPhkAbsenStageEnum.STAGE_1 &&
      callLetter.callStatus == SubmissionPhkAbsenStatusEnum.STAGE_1_SUBMITTED
    ) {
      if (temp.totalAbsen - callLetter.absentCountStage1 >= absentCountStage2) {
        await this.callLetterService.updateStatus(callLetter.id, {
          callStage: SubmissionPhkAbsenStageEnum.STAGE_2,
          callStatus: SubmissionPhkAbsenStatusEnum.STAGE_2_PENDING,
          absentCount: temp.totalAbsen,
        });
      }
    } else if (
      callLetter.callStage == SubmissionPhkAbsenStageEnum.STAGE_2 &&
      callLetter.callStatus == SubmissionPhkAbsenStatusEnum.STAGE_2_SUBMITTED
    ) {
      if (
        temp.totalAbsen - callLetter.absentCountStage2 >=
        absentCountPhkSubmission
      ) {
        await this.callLetterService.updateStatus(callLetter.id, {
          callStage: SubmissionPhkAbsenStageEnum.PENGAJUAN_SURAT_PHK,
          callStatus: SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_PENDING,
          absentCount: temp.totalAbsen,
        });
      }
    }
  }
}
