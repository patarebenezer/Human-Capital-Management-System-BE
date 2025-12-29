import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Like, Repository } from 'typeorm';
import { CreateOffboardingAnswerDto } from './dto/create-offboarding-answer.dto';
import { UpdateOffboardingAnswerDto } from './dto/update-offboarding-answer.dto';
import { OffBoardingAnswer } from './entities/offboarding-answer.entity';

export class OffBoardingAnswerService {
  constructor(
    @InjectRepository(OffBoardingAnswer)
    private readonly offboardingAnswerRepository: Repository<OffBoardingAnswer>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createOffboardingAnswerDto: CreateOffboardingAnswerDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingAnswerRepository.insert({
      ...createOffboardingAnswerDto,
    });

    return createOffboardingAnswerDto;
  }

  async findAll(answer: string, page: number, limit: number) {
    const filter: any = {};

    if (answer) {
      filter.answer = Like(`%${answer}%`);
    }

    return await paginate(
      this.offboardingAnswerRepository,
      { page, limit },
      {
        where: filter,
        order: { answer: 'asc' },
        relations: ['offboardingQuestion'],
      },
    );
  }

  async findOne(id: string) {
    const data = await this.offboardingAnswerRepository.findOneBy({ id });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async update(
    id: string,
    updateOffboardingAnswerDto: UpdateOffboardingAnswerDto,
    agata: AgataHeaders,
  ) {
    await this.offboardingAnswerRepository.update(id, {
      ...updateOffboardingAnswerDto,
    });

    return 'success update';
  }

  async remove(id: string) {
    const checkIsDataExist = await this.offboardingAnswerRepository.findBy({
      id,
    });

    if (checkIsDataExist.length === 0) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return await this.offboardingAnswerRepository.delete(id);
  }
}
