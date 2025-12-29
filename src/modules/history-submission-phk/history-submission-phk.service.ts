import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateHistorySubmissionPhkDto } from './dto/create-history-submission-phk.dto';
import { HistorySubmissionPhk } from './entities/history-submission-phk.entity';

export class HistorySubmissionPhkService {
  constructor(
    @InjectRepository(HistorySubmissionPhk)
    private readonly historySubmissionPhk: Repository<HistorySubmissionPhk>,
  ) {}

  async create(data: CreateHistorySubmissionPhkDto) {
    const history = this.historySubmissionPhk.create(data);

    return await this.historySubmissionPhk.save(history);
  }

  async createSubmissionHistory(data: CreateHistorySubmissionPhkDto) {
    return this.create(data);
  }

  async createApprovalHistory(data: CreateHistorySubmissionPhkDto) {
    let approvalComment = '';

    if (data.status === 'APPROVED') {
      approvalComment = data.comment ? data.comment : 'Approved';
    } else {
      approvalComment = data.comment ? data.comment : 'Rejected';
    }

    return this.create({
      ...data,
      comment: approvalComment,
    });
  }
  async findBySubmissionPhkId(submissionPhkId: string) {
    return this.historySubmissionPhk.find({
      where: { submissionPhkId: submissionPhkId },
    });
  }
}
