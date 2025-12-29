import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { CreateOffboardingSubmissionInterviewEssayDto } from './dto/create-offboarding-submission-interview-essay.dto';
import { OffboardingSubmissionInterviewEssay } from './entities/offboarding-submission-interview-essay.entity';

export class OffboardingSubmissionInterviewEssayService {
  constructor(
    @InjectRepository(OffboardingSubmissionInterviewEssay)
    private readonly OffboardingSubmissionInterviewEssayRepository: Repository<OffboardingSubmissionInterviewEssay>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createOffboardingSubmissionInterviewEssayDto: CreateOffboardingSubmissionInterviewEssayDto,
  ) {
    const offboardingInterviewEssay =
      this.OffboardingSubmissionInterviewEssayRepository.create({
        ...createOffboardingSubmissionInterviewEssayDto,
      });

    return await this.OffboardingSubmissionInterviewEssayRepository.save(
      offboardingInterviewEssay,
    );
  }

  async findAll(page: number, limit: number) {
    return await paginate(
      this.OffboardingSubmissionInterviewEssayRepository,
      { page, limit },
      {
        // order: { short_nik: 'asc' },
      },
    );
  }

  async findOne(id: string) {
    const data =
      await this.OffboardingSubmissionInterviewEssayRepository.findOneBy({
        id,
      });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }
}
