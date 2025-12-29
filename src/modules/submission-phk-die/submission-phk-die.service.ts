import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSubmissionPhkDieDto } from './dto/create-submission-phk.dto';
import { SubmissionPhkDie } from './entities/submission-phk-die.entity';

export class SubmissionPhkDieService {
  constructor(
    @InjectRepository(SubmissionPhkDie)
    private readonly submissionPhkRepository: Repository<SubmissionPhkDie>,
  ) {}

  async create(dto: CreateSubmissionPhkDieDto): Promise<SubmissionPhkDie> {
    const submissionPhkDie = this.submissionPhkRepository.create(dto);
    return await this.submissionPhkRepository.save(submissionPhkDie);
  }

  async updateBySubmissionPhkId(
    submissionPhkId: string,
    dto: Partial<CreateSubmissionPhkDieDto>,
  ) {
    return this.submissionPhkRepository.update({ submissionPhkId }, dto);
  }
}
