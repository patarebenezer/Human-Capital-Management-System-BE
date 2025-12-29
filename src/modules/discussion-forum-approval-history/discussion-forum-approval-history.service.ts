import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateForumApprovalHistoryDto } from './dto/create-forum-approval-history.dto';
import { DiscussionForumApprovalHistory } from './entities/discussion-forum-approval-history.entity';

@Injectable()
export class ForumApprovalHistoryService {
  constructor(
    @InjectRepository(DiscussionForumApprovalHistory)
    private readonly approvalHistoryRepository: Repository<DiscussionForumApprovalHistory>,
  ) {}

  async save(
    createDto: CreateForumApprovalHistoryDto,
  ): Promise<DiscussionForumApprovalHistory> {
    return this.approvalHistoryRepository.save(createDto);
  }
}
