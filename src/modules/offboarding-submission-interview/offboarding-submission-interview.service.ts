import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { CreateOffboardingSubmissionInterviewDto } from './dto/create-offboarding-submission-interview.dto';
import { OffboardingSubmissionInterview } from './entities/offboarding-submission-interview.entity';

export class OffboardingSubmissionInterviewService {
  constructor(
    @InjectRepository(OffboardingSubmissionInterview)
    private readonly OffboardingSubmissionInterviewRepository: Repository<OffboardingSubmissionInterview>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createOffboardingSubmissionInterviewDto: CreateOffboardingSubmissionInterviewDto,
  ) {
    const offboardingInterview =
      this.OffboardingSubmissionInterviewRepository.create({
        ...createOffboardingSubmissionInterviewDto,
      });

    return await this.OffboardingSubmissionInterviewRepository.save(
      offboardingInterview,
    );
  }

  async findAll(page: number, limit: number) {
    return await paginate(this.OffboardingSubmissionInterviewRepository, {
      page,
      limit,
    });
  }

  async findOne(id: string) {
    const data = await this.OffboardingSubmissionInterviewRepository.findOneBy({
      id,
    });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }
}
