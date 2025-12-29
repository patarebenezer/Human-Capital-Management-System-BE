import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSubmissionPhkViolationDto } from './dto/create-submission-phk-violation.dto';
import { SubmissionPhkViolation } from './entities/submission-phk-violation.entity';

export class SubmissionPhkViolationService {
  constructor(
    @InjectRepository(SubmissionPhkViolation)
    private readonly submissionPhkRepository: Repository<SubmissionPhkViolation>,
  ) {}

  async create(
    dto: CreateSubmissionPhkViolationDto,
  ): Promise<SubmissionPhkViolation> {
    const submissionPhkDie = this.submissionPhkRepository.create(dto);
    return await this.submissionPhkRepository.save(submissionPhkDie);
  }
}
