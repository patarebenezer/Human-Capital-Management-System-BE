import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SettingKeyEnum } from 'src/shared/utils/enum';
import { In, Repository } from 'typeorm';
import { Setting } from './entities/setting.entity';

@Injectable()
export class SettingService {
  constructor(
    @InjectRepository(Setting)
    private readonly settingRepository: Repository<Setting>,
  ) {}

  async findOneByKey(key: SettingKeyEnum): Promise<Setting> {
    return this.settingRepository.findOne({ where: { key } });
  }

  async findByKey(key: SettingKeyEnum): Promise<Setting[]> {
    return this.settingRepository.find({ where: { key } });
  }

  async findCorporateBandCodeByGrade(grade: string): Promise<Setting> {
    const matchingKeys = Object.values(SettingKeyEnum).filter((key) =>
      key.includes('BOD'),
    );

    const setting = await this.settingRepository.findOne({
      where: {
        key: In(matchingKeys),
        value: grade,
      },
    });
    return setting;
  }
}
