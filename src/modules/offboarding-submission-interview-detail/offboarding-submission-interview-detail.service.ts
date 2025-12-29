import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { CreateOffboardingSubmissionInterviewDetailDto } from './dto/create-offboarding-submission-interview-detail.dto';
import { OffboardingSubmissionInterviewDetail } from './entities/offboarding-submission-interview-detail.entity';

export class OffboardingSubmissionInterviewDetailService {
  constructor(
    @InjectRepository(OffboardingSubmissionInterviewDetail)
    private readonly OffboardingSubmissionInterviewDetailRepository: Repository<OffboardingSubmissionInterviewDetail>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createOffboardingSubmissionInterviewDetailDto: CreateOffboardingSubmissionInterviewDetailDto,
    agata: AgataHeaders,
  ) {
    await this.OffboardingSubmissionInterviewDetailRepository.insert({
      ...createOffboardingSubmissionInterviewDetailDto,
    });

    return createOffboardingSubmissionInterviewDetailDto;
  }

  async findAll(page: number, limit: number) {
    return await paginate(
      this.OffboardingSubmissionInterviewDetailRepository,
      { page, limit },
      {
        // order: { short_nik: 'asc' },
      },
    );
  }

  async findOne(id: string) {
    const data =
      await this.OffboardingSubmissionInterviewDetailRepository.findOneBy({
        id,
      });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }
}
