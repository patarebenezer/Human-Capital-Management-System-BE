import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateApprovalSubmissionPhkDto } from './dto/create-approval-submission-phk.dto';
import { ApprovalSubmissionPhk } from './entities/approval-submission-phk.entity';

export class ApprovalSubmissionPhkService {
  constructor(
    @InjectRepository(ApprovalSubmissionPhk)
    private readonly submissionPhkRepository: Repository<ApprovalSubmissionPhk>,
  ) {}

  async create(
    dto: CreateApprovalSubmissionPhkDto,
  ): Promise<ApprovalSubmissionPhk> {
    const approvalSubmissionPhk = this.submissionPhkRepository.create(dto);
    return this.submissionPhkRepository.save(approvalSubmissionPhk);
  }

  async findBySubmissionPhkId(submissionPhkId: string) {
    return this.submissionPhkRepository.find({ where: { submissionPhkId } });
  }

  async findBySubmissionPhkIdAndShortNik(
    submissionPhkId: string,
    shortNik: string,
  ) {
    return this.submissionPhkRepository.findOne({
      where: { submissionPhkId, shortNik },
    });
  }

  async findByShortNik(shortNik: string) {
    return this.submissionPhkRepository.find({ where: { shortNik } });
  }

  async update(id: string, dto: Partial<CreateApprovalSubmissionPhkDto>) {
    return this.submissionPhkRepository.save({ id, ...dto });
  }

  async resetApprovalFlow(submissionPhkId: string) {
    // Soft delete all existing approvals for this submission
    await this.submissionPhkRepository.softDelete({ submissionPhkId });
  }

  async deleteBySubmissionPhkId(submissionPhkId: string) {
    return await this.submissionPhkRepository.delete({ submissionPhkId });
  }
}
