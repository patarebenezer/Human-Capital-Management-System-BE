import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { Repository } from 'typeorm';
import { CreateSubmissionPhkRetireDto } from './dto/create-submission-phk-retire.dto';
import { SubmissionPhkRetire } from './entities/submission-phk-retire.entity';

export class SubmissionPhkRetireService {
  constructor(
    @InjectRepository(SubmissionPhkRetire)
    private readonly SubmissionPhkRepository: Repository<SubmissionPhkRetire>,

    private readonly cacheService: CacheService,
  ) {}

  async create(
    createSubmissionPhkRetireDto: CreateSubmissionPhkRetireDto,
    agata: AgataHeaders,
  ) {
    await this.SubmissionPhkRepository.insert({
      ...createSubmissionPhkRetireDto,
    });

    return createSubmissionPhkRetireDto;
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
    const submissionPhkRetire = await this.SubmissionPhkRepository.findOneBy({
      submission_phk_id: submissionPhkId,
    });

    if (!submissionPhkRetire) {
      throw new NotFoundException(`Submission PHK Retire not found`);
    }

    await this.SubmissionPhkRepository.update(submissionPhkRetire.id, data);

    return {
      ...submissionPhkRetire,
      ...data,
    };
  }
}
