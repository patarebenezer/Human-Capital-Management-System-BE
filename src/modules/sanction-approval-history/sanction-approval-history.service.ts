import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSanctionApprovalHistoryDto } from './dto/sanction-approval-history.dto';
import { SanctionApprovalHistory } from './entities/sanction-approval-history.entity';

@Injectable()
export class SanctionApprovalHistoryService {
  constructor(
    @InjectRepository(SanctionApprovalHistory)
    private readonly approvalHistoryRepository: Repository<SanctionApprovalHistory>,
  ) {}

  async save(
    createDto: CreateSanctionApprovalHistoryDto,
  ): Promise<SanctionApprovalHistory> {
    return this.approvalHistoryRepository.save(createDto);
  }
}
