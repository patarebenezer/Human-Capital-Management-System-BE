import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { CreateSubmissionPhkSickDto } from './dto/create-submission-phk-sick.dto';
import { SubmissionPhkSick } from './entities/submission-phk-sick.entity';

export class SubmissionPhkSickService {
  constructor(
    @InjectRepository(SubmissionPhkSick)
    private readonly SubmissionPhkRepository: Repository<SubmissionPhkSick>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createSubmissionPhkSickDto: CreateSubmissionPhkSickDto,
    agata: AgataHeaders,
  ) {
    await this.SubmissionPhkRepository.insert({
      ...createSubmissionPhkSickDto,
    });

    return createSubmissionPhkSickDto;
  }

  async findAll(short_nik: string, page: number, limit: number) {
    const filter: any = {};

    if (short_nik) {
      filter.short_nik = short_nik;
    }

    return await paginate(
      this.SubmissionPhkRepository,
      { page, limit },
      {
        where: filter,
        order: { short_nik: 'asc' },
      },
    );
  }

  async findOne(id: string) {
    const data = await this.SubmissionPhkRepository.findOneBy({ id });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async updateBySubmissionPhkId(
    submissionPhkId: string,
    data: Record<string, any>,
  ) {
    const submissionPhkSick = await this.SubmissionPhkRepository.findOneBy({
      submission_phk_id: submissionPhkId,
    });

    if (!submissionPhkSick) {
      throw new NotFoundException(`Submission PHK Sick not found`);
    }

    await this.SubmissionPhkRepository.update(submissionPhkSick.id, data);

    return {
      ...submissionPhkSick,
      ...data,
    };
  }
}
