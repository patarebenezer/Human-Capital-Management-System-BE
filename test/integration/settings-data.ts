import { Setting } from 'src/modules/settings/entities/setting.entity';
import { SettingKeyEnum } from 'src/shared/utils/enum';
import { Repository } from 'typeorm';

export const initiateSettingsData = async (
  settingRepository: Repository<Setting>,
) => {
  await settingRepository.save([
    {
      key: SettingKeyEnum.ABSENT_COUNT_STAGE_1,
      value: '5',
    },
    {
      key: SettingKeyEnum.ABSENT_COUNT_STAGE_2,
      value: '2',
    },
    {
      key: SettingKeyEnum.ABSENT_COUNT_PENGAJUAN_SURAT_PHK,
      value: '3',
    },
    {
      key: SettingKeyEnum.ADMIN_POSITION_CODE,
      value: 'STF0002810',
    },
    {
      key: SettingKeyEnum.ADMIN_POSITION_CODE,
      value: 'KADP0002810',
    },
    {
      key: SettingKeyEnum.ADMIN_POSITION_CODE,
      value: 'SPC0002810',
    },
    {
      key: SettingKeyEnum.BOD_1,
      value: '18',
    },
    {
      key: SettingKeyEnum.BOD_1,
      value: '17',
    },
    {
      key: SettingKeyEnum.BOD_1,
      value: '16',
    },
    {
      key: SettingKeyEnum.BOD_2,
      value: '15',
    },
    {
      key: SettingKeyEnum.BOD_2,
      value: '14',
    },
    {
      key: SettingKeyEnum.BOD_3,
      value: '13',
    },
    {
      key: SettingKeyEnum.BOD_3,
      value: '12',
    },
    {
      key: SettingKeyEnum.BOD_3,
      value: '11',
    },
    {
      key: SettingKeyEnum.BOD_4,
      value: '10',
    },
    {
      key: SettingKeyEnum.BOD_4,
      value: '9',
    },
    {
      key: SettingKeyEnum.BOD_4,
      value: '8',
    },
    {
      key: SettingKeyEnum.BOD_4,
      value: '7',
    },
    {
      key: SettingKeyEnum.BOD_3,
      value: '6',
    },
    {
      key: SettingKeyEnum.BOD_5,
      value: '5',
    },
    {
      key: SettingKeyEnum.BOD_5,
      value: '4',
    },
  ]);
};
