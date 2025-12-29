import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Like, Repository } from 'typeorm';
import { CreateOffboardingAnswerLikertScaleDto } from './dto/create-offboarding-answer-likert-scale.dto';
import { UpdateOffboardingAnswerLikertScaleDto } from './dto/update-offboarding-answer-likert-scale.dto';
import { OffBoardingAnswerLikertScale } from './entities/offboarding-answer-likert-scale.entity';

export class OffBoardingAnswerLikertScaleService {
  constructor(
    @InjectRepository(OffBoardingAnswerLikertScale)
    private readonly offboardingAnswerLikertScaleRepository: Repository<OffBoardingAnswerLikertScale>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createOffboardingAnswerLikertScaleDto: CreateOffboardingAnswerLikertScaleDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingAnswerLikertScaleRepository.insert({
      ...createOffboardingAnswerLikertScaleDto,
    });

    return createOffboardingAnswerLikertScaleDto;
  }

  async findAll(answer: string, page: number, limit: number) {
    const filter: any = {};

    if (answer) {
      filter.answer = Like(`%${answer}%`);
    }

    return await paginate(
      this.offboardingAnswerLikertScaleRepository,
      { page, limit },
      {
        where: filter,
        order: { name: 'asc' },
        relations: ['offboardingQuestion', 'offBoardingQuestionLikertScale'],
      },
    );
  }

  async findOne(id: string) {
    const data = await this.offboardingAnswerLikertScaleRepository.findOneBy({
      id,
    });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async update(
    id: string,
    updateOffboardingAnswerLikertScaleDto: UpdateOffboardingAnswerLikertScaleDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingAnswerLikertScaleRepository.update(id, {
      ...updateOffboardingAnswerLikertScaleDto,
    });

    return 'success update';
  }

  async remove(id: string) {
    const checkIsDataExist =
      await this.offboardingAnswerLikertScaleRepository.findBy({ id });

    if (checkIsDataExist.length === 0) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return await this.offboardingAnswerLikertScaleRepository.delete(id);
  }
}
