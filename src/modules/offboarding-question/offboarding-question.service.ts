import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Like, Repository } from 'typeorm';
import { CreateOffboardingQuestionDto } from './dto/create-offboarding-question.dto';
import { UpdateOffboardingQuestionDto } from './dto/update-offboarding-question.dto';
import { OffBoardingQuestion } from './entities/offboarding-question.entity';

export class OffBoardingQuestionService {
  constructor(
    @InjectRepository(OffBoardingQuestion)
    private readonly offboardingQuestionRepository: Repository<OffBoardingQuestion>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createOffboardingQuestionDto: CreateOffboardingQuestionDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingQuestionRepository.insert({
      ...createOffboardingQuestionDto,
    });

    return createOffboardingQuestionDto;
  }

  async findAll(type: string, page: number, limit: number) {
    const filter: any = {};

    if (type) {
      filter.type = Like(`%${type}%`);
    }

    return await paginate(
      this.offboardingQuestionRepository,
      { page, limit },
      {
        where: filter,
        order: { type: 'asc' },
        relations: ['offboardingQuestionGroup'],
      },
    );
  }

  async findOne(id: string) {
    const data = await this.offboardingQuestionRepository.findOneBy({ id });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async update(
    id: string,
    updateOffboardingQuestionDto: UpdateOffboardingQuestionDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingQuestionRepository.update(id, {
      ...updateOffboardingQuestionDto,
    });

    return 'success update';
  }

  async remove(id: string) {
    const checkIsDataExist = await this.offboardingQuestionRepository.findBy({
      id,
    });

    if (checkIsDataExist.length === 0) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return await this.offboardingQuestionRepository.delete(id);
  }
}
