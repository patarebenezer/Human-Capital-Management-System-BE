import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Like, Repository } from 'typeorm';
import { CreateOffboardingQuestionLikertScaleDto } from './dto/create-offboarding-question-likert-scale.dto';
import { UpdateOffboardingQuestionLikertScaleDto } from './dto/update-offboarding-question-likert-scale.dto';
import { OffBoardingQuestionLikertScale } from './entities/offboarding-question-likert-scale.entity';

export class OffBoardingQuestionLikertScaleService {
  constructor(
    @InjectRepository(OffBoardingQuestionLikertScale)
    private readonly offboardingQuestionLikertScaleRepository: Repository<OffBoardingQuestionLikertScale>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createOffboardingQuestionLikertScaleDto: CreateOffboardingQuestionLikertScaleDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingQuestionLikertScaleRepository.insert({
      ...createOffboardingQuestionLikertScaleDto,
    });

    return createOffboardingQuestionLikertScaleDto;
  }

  async findAll(question: string, page: number, limit: number) {
    const filter: any = {};

    if (question) {
      filter.question = Like(`%${question}%`);
    }

    return await paginate(
      this.offboardingQuestionLikertScaleRepository,
      { page, limit },
      {
        where: filter,
        order: { question: 'asc' },
      },
    );
  }

  async findOne(id: string) {
    const data = await this.offboardingQuestionLikertScaleRepository.findOneBy({
      id,
    });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async update(
    id: string,
    updateOffboardingQuestionLikertScaleDto: UpdateOffboardingQuestionLikertScaleDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingQuestionLikertScaleRepository.update(id, {
      ...updateOffboardingQuestionLikertScaleDto,
    });

    return 'success update';
  }

  async remove(id: string) {
    const checkIsDataExist =
      await this.offboardingQuestionLikertScaleRepository.findBy({ id });

    if (checkIsDataExist.length === 0) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return await this.offboardingQuestionLikertScaleRepository.delete(id);
  }
}
