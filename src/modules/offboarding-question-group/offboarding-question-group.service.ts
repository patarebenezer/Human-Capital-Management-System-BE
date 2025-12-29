import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Like, Repository } from 'typeorm';
import { CreateOffboardingQuestionGroupDto } from './dto/create-offboarding-question-group.dto';
import { UpdateOffboardingQuestionGroupDto } from './dto/update-offboarding-question-group.dto';
import { OffBoardingQuestionGroup } from './entities/offboarding-question-group.entity';

export class OffBoardingQuestionGroupService {
  constructor(
    @InjectRepository(OffBoardingQuestionGroup)
    private readonly offboardingQuestionGroupRepository: Repository<OffBoardingQuestionGroup>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createOffboardingQuestionGroupDto: CreateOffboardingQuestionGroupDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingQuestionGroupRepository.insert({
      ...createOffboardingQuestionGroupDto,
    });

    return createOffboardingQuestionGroupDto;
  }

  async findAll(name: string, page: number, limit: number) {
    const filter: any = {};

    if (name) {
      filter.name = Like(`%${name}%`);
    }

    return await paginate(
      this.offboardingQuestionGroupRepository,
      { page, limit },
      {
        where: filter,
        order: { name: 'asc' },
        relations: [
          'offboarding_question',
          'offboarding_question.offboarding_answer',
          'offboarding_question.offboarding_question_likert_scale',
          'offboarding_question.offboarding_question_likert_scale.offboarding_answer_likert_scale',
        ],
      },
    );
  }

  async findOne(id: string) {
    const data = await this.offboardingQuestionGroupRepository.findOneBy({
      id,
    });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async update(
    id: string,
    updateOffboardingQuestionGroupDto: UpdateOffboardingQuestionGroupDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingQuestionGroupRepository.update(id, {
      ...updateOffboardingQuestionGroupDto,
    });

    return 'success update';
  }

  async remove(id: string) {
    const checkIsDataExist =
      await this.offboardingQuestionGroupRepository.findBy({ id });

    if (checkIsDataExist.length === 0) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return await this.offboardingQuestionGroupRepository.delete(id);
  }
}
