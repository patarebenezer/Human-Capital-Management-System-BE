import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSubmissionPhkCourtDto } from './dto/create-submission-phk-criminal-court.dto';
import { SubmissionPhkCourt } from './entities/submission-phk-criminal-court.entity';

export class SubmissionPhkCourtService {
  constructor(
    @InjectRepository(SubmissionPhkCourt)
    private readonly submissionPhkRepository: Repository<SubmissionPhkCourt>,
  ) {}

  async create(dto: CreateSubmissionPhkCourtDto): Promise<SubmissionPhkCourt> {
    const submissionPhkCourt = this.submissionPhkRepository.create(dto);
    return await this.submissionPhkRepository.save(submissionPhkCourt);
  }

  async updateBySubmissionPhkId(
    submissionPhkId: string,
    dto: CreateSubmissionPhkCourtDto,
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
