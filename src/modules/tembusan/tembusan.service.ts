import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTembusanDto } from './dto/create-tembusan.dto';
import { UpdateTembusanDto } from './dto/update-tembusan.dto';
import { Distribution } from './entities/tembusan.entity';

export class TembusanService {
  constructor(
    @InjectRepository(Distribution)
    private readonly submissionPhkRepository: Repository<Distribution>,
  ) {}

  async findBySubmissionPhkId(
    submissionPhkId: string,
  ): Promise<Distribution[]> {
    return this.submissionPhkRepository.findBy({ submissionPhkId });
  }

  async createBulk(dto: CreateTembusanDto[]): Promise<Distribution[]> {
    const tembusan = this.submissionPhkRepository.create(dto);
    return await this.submissionPhkRepository.save(tembusan);
  }

  async update(dto: UpdateTembusanDto): Promise<Distribution> {
    return this.submissionPhkRepository.save(dto);
  }

  async deleteBySubmissionPhkId(submissionPhkId: string) {
    return await this.submissionPhkRepository.delete({ submissionPhkId });
  }

  async deleteById(id: string) {
    return this.submissionPhkRepository.delete({ id });
  }
}
