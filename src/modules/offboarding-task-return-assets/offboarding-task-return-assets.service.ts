import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { statusDearis } from 'src/shared/utils/constant';
import { DearisReturnAssetsStatus } from 'src/shared/utils/enum';
import { Repository } from 'typeorm';
import { ReturnAssetsService } from '../return-assets/return-assets.service';
import { CreateOffboardingTaskReturnAssetsDto } from './dto/create-offboarding-task-return-assets.dto';
import { OffboardingTaskReturnAssets } from './entities/offboarding-task-return-assets.entity';

export class OffboardingTaskReturnAssetsService {
  constructor(
    @InjectRepository(OffboardingTaskReturnAssets)
    private readonly OffboardingTaskReturnAssets: Repository<OffboardingTaskReturnAssets>,
    private readonly returnAssetsService: ReturnAssetsService,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createOffboardingTaskReturnAssetsDto: CreateOffboardingTaskReturnAssetsDto,
    agata: AgataHeaders,
  ) {
    await this.OffboardingTaskReturnAssets.insert({
      ...createOffboardingTaskReturnAssetsDto,
    });

    const submissionPhk = await this.OffboardingTaskReturnAssets.findOne({
      where: {
        submission_phk_id:
          createOffboardingTaskReturnAssetsDto.submission_phk_id,
      },
    });

    await this.OffboardingTaskReturnAssets.update(submissionPhk.id, {
      status: DearisReturnAssetsStatus.SK_PHK_BELUM_DIBUAT,
    });

    return createOffboardingTaskReturnAssetsDto;
  }

  async findAll(short_nik: string, page: number, limit: number) {
    const filter: any = {};

    if (short_nik) {
      filter.short_nik = short_nik;
    }

    return await paginate(
      this.OffboardingTaskReturnAssets,
      { page, limit },
      {
        where: filter,
        order: { short_nik: 'asc' },
      },
    );
  }

  async findOne(id: string) {
    const data = await this.OffboardingTaskReturnAssets.findOneBy({ id });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async getProgressByPhk(id: string, agata?: AgataHeaders) {
    let result = false;
    const data = await this.returnAssetsService.findIntern(
      id,
      agata,
      'progress',
    );
    if (data && data?.inventories.length > 0) {
      result =
        data.inventories.filter(
          (item: { status: string }) => item.status === statusDearis.RETURNED,
        ).length === data.inventories.length;
    }

    return result;
  }
}
