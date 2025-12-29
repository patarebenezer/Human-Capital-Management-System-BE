import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSubmissionPhkDetainedDto } from './dto/create-submission-phk-detained.dto';
import { SubmissionPhkDetained } from './entities/submission-phk-detained.entity';

export class SubmissionPhkDetainedService {
  constructor(
    @InjectRepository(SubmissionPhkDetained)
    private readonly submissionPhkRepository: Repository<SubmissionPhkDetained>,
  ) {}

  async create(
    dto: CreateSubmissionPhkDetainedDto,
  ): Promise<SubmissionPhkDetained> {
    const submissionPhkDie = this.submissionPhkRepository.create(dto);
    return await this.submissionPhkRepository.save(submissionPhkDie);
  }

  async updateBySubmissionPhkId(
    submissionPhkId: string,
    dto: CreateSubmissionPhkDetainedDto,
  ) {
    await this.submissionPhkRepository.update(
      { submissionPhkId },
      {
        ...dto,
        submissionPhkId,
      },
    );
    return await this.submissionPhkRepository.findOneBy({
      submissionPhkId: submissionPhkId,
    });
  }
}
