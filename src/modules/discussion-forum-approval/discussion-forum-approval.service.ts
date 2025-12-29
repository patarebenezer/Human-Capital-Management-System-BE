import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import {
  DiscussionForumEmployeeStatus,
  DiscussionForumStatus,
  SortOrder,
  StatusApproval,
} from 'src/shared/utils/enum';
import { In, Repository } from 'typeorm';
import { ForumApprovalHistoryService } from '../discussion-forum-approval-history/discussion-forum-approval-history.service';
import { DiscussionForumService } from '../discussion-forum/discussion-forum.service';
import { DiscussionForum } from '../discussion-forum/entities/discussion-forum.entity';
import { ForumMembers } from '../discussion-forum/entities/forum-members.entity';
import { EthicsLhppService } from '../ethics-lhpp/ethics-lhpp.service';
import { SanctionService } from '../sanction/sanction.service';
import { CreateDiscussionForumApprovalDto } from './dto/create-discussion-forum-approval.dto';
import { UpdateDiscussionForumApprovalDto } from './dto/update-discussion-forum-approval.dto';
import { DiscussionForumApproval } from './entities/discussion-forum-approval.entity';

@Injectable()
export class DiscussionForumApprovalService {
  constructor(
    @InjectRepository(DiscussionForumApproval)
    private readonly discussionForumApprovalRepository: Repository<DiscussionForumApproval>,
    @InjectRepository(ForumMembers)
    private readonly forumMembersRepository: Repository<ForumMembers>,
    @InjectRepository(DiscussionForum)
    private readonly discussionForumRepository: Repository<DiscussionForum>,
    private readonly discussionForumService: DiscussionForumService,
    private readonly sanctionService: SanctionService,
    private readonly ethicsLhppService: EthicsLhppService,
    private readonly approvalHistoryService: ForumApprovalHistoryService,
  ) {}

  async createApprovalWorkflow(
    dto: CreateDiscussionForumApprovalDto,
  ): Promise<DiscussionForumApproval[]> {
    const discussionForum = await this.discussionForumRepository.findOne({
      where: { id: dto.discussion_forum_id },
    });

    if (!discussionForum) {
      throw new NotFoundException(
        `Discussion forum ${dto.discussion_forum_id} not found`,
      );
    }

    for (const approval of dto.approvals) {
      const memberIds = approval.forum_member_ids;
      const members = await this.forumMembersRepository.find({
        where: {
          id: In(memberIds),
        },
      });

      if (members.length !== memberIds.length) {
        throw new NotFoundException(
          `Some forum members not found for sequence ${approval.sequence}`,
        );
      }
    }

    const approvals: DiscussionForumApproval[] = [];

    for (const approvalData of dto.approvals) {
      const forumMembers = await this.forumMembersRepository.find({
        where: {
          id: In(approvalData.forum_member_ids),
        },
      });

      for (const forumMember of forumMembers) {
        const approval = this.discussionForumApprovalRepository.create({
          discussion_forum: { id: dto.discussion_forum_id },
          sequence: approvalData.sequence,
          status: StatusApproval.WAITING_APPROVAL,
          forum_member: forumMember,
        });

        approvals.push(approval);
      }
    }

    return this.discussionForumApprovalRepository.save(approvals);
  }

  async findAll(): Promise<DiscussionForumApproval[]> {
    return this.discussionForumApprovalRepository.find({
      relations: ['discussion_forum', 'forum_member', 'forum_member.employee'],
      order: { sequence: SortOrder.ASC },
    });
  }

  async findOne(id: string): Promise<DiscussionForumApproval> {
    return await this.discussionForumApprovalRepository.findOne({
      where: { id },
      relations: [
        'discussion_forum',
        'forum_member',
        'forum_member.employee',
        'employee',
        'lhpp',
      ],
    });
  }

  async findByForum(forumId: string): Promise<DiscussionForumApproval[]> {
    return this.discussionForumApprovalRepository.find({
      where: { discussion_forum: { id: forumId } },
      relations: ['discussion_forum', 'forum_member', 'forum_member.employee'],
      order: { sequence: SortOrder.ASC },
    });
  }

  async getApprovalWorkflowStatus(
    forumId: string,
    agata: AgataHeaders,
  ): Promise<{
    currentActiveSequence: number;
    hasRejected: boolean;
    allApproved: boolean;
    approvals: DiscussionForumApproval[];
  }> {
    const approvals = await this.findByForum(forumId);

    const approval = await this.discussionForumApprovalRepository
      .createQueryBuilder('approval')
      .leftJoinAndSelect('approval.discussion_forum', 'discussion_forum')
      .leftJoinAndSelect('approval.forum_member', 'forum_member')
      .leftJoinAndSelect('approval.lhpp', 'lhpp')
      .leftJoinAndSelect('approval.employee', 'employee')
      .leftJoinAndSelect('forum_member.employee', 'forum_member_employee')
      .where('approval.discussion_forum_id = :forumId', { forumId })
      .andWhere('forum_member_employee.short_nik = :shortNik', {
        shortNik: agata.userId,
      })
      .orderBy('approval.sequence', SortOrder.ASC)
      .getOne();

    const currentActive = await this.getCurrentActiveApproval(
      approval.discussion_forum_id,
      approval.lhpp_id,
      approval.employee_id,
      agata.userId,
    );
    const currentActiveSequence = currentActive?.sequence;

    const hasRejected = approvals.some(
      (approval) => approval.status === StatusApproval.REJECTED,
    );

    const allApproved =
      approvals.length > 0 &&
      approvals.every(
        (approval) => approval.status === StatusApproval.APPROVED,
      );

    return {
      currentActiveSequence,
      hasRejected,
      allApproved,
      approvals,
    };
  }

  async getCurrentActiveApproval(
    forumId: string,
    lhppId: string,
    employeeId: string,
    userId: string,
  ): Promise<DiscussionForumApproval | null> {
    const queryBuilder = this.discussionForumApprovalRepository
      .createQueryBuilder('approval')
      .leftJoinAndSelect('approval.forum_member', 'forum_member')
      .leftJoinAndSelect('approval.discussion_forum', 'discussion_forum')
      .leftJoinAndSelect('forum_member.employee', 'employee')
      .where('approval.discussion_forum_id = :forumId', { forumId })
      .andWhere('approval.lhpp_id = :lhppId', { lhppId })
      .andWhere('approval.employee_id = :employeeId', { employeeId })
      .andWhere('employee.short_nik = :shortNik', { shortNik: userId })
      .andWhere('approval.status = :status', {
        status: StatusApproval.WAITING_APPROVAL,
      })
      .orderBy('approval.sequence', SortOrder.ASC);

    const result = await queryBuilder.getOne();

    return result;
  }

  async getPreviousApproval(
    forumId: string,
    lhppId: string,
    employeeId: string,
    sequence: number,
  ): Promise<DiscussionForumApproval | null> {
    const queryBuilder = this.discussionForumApprovalRepository
      .createQueryBuilder('approval')
      .leftJoinAndSelect('approval.forum_member', 'forum_member')
      .leftJoinAndSelect('approval.discussion_forum', 'discussion_forum')
      .leftJoinAndSelect('forum_member.employee', 'employee')
      .where('approval.discussion_forum_id = :forumId', { forumId })
      .andWhere('approval.lhpp_id = :lhppId', { lhppId })
      .andWhere('approval.employee_id = :employeeId', { employeeId })
      .andWhere('approval.status = :status', {
        status: StatusApproval.WAITING_APPROVAL,
      })
      .andWhere('approval.sequence = :sequence', { sequence })
      .orderBy('approval.sequence', SortOrder.ASC);

    const result = await queryBuilder.getOne();

    return result;
  }

  async updateStatus(
    id: string,
    dto: UpdateDiscussionForumApprovalDto,
    agata: AgataHeaders,
  ): Promise<DiscussionForumApproval> {
    try {
      const discussionForumApproval =
        await this.discussionForumApprovalRepository
          .createQueryBuilder('approval')
          .leftJoinAndSelect('approval.discussion_forum', 'discussion_forum')
          .leftJoinAndSelect('approval.forum_member', 'forum_member')
          .leftJoinAndSelect('approval.lhpp', 'lhpp')
          .leftJoinAndSelect('approval.employee', 'employee')
          .leftJoinAndSelect('forum_member.employee', 'forum_member_employee')
          .where('approval.id = :id', { id })
          .andWhere('forum_member_employee.short_nik = :shortNik', {
            shortNik: agata.userId,
          })
          .orderBy('approval.sequence', SortOrder.ASC)
          .getOne();

      this.validateUpdateStatus(id, discussionForumApproval);

      const currentActive = await this.getCurrentActiveApproval(
        discussionForumApproval.discussion_forum_id,
        discussionForumApproval.lhpp_id,
        discussionForumApproval.employee_id,
        agata.userId,
      );

      if (currentActive.sequence > 0) {
        const previousApproval = await this.getPreviousApproval(
          discussionForumApproval.discussion_forum_id,
          discussionForumApproval.lhpp_id,
          discussionForumApproval.employee_id,
          currentActive.sequence - 1,
        );

        if (previousApproval)
          throw new BadRequestException(
            'Approval required for previous request before continuing',
          );
      }

      if (!currentActive || currentActive.id !== discussionForumApproval.id) {
        throw new BadRequestException(
          'Approval must be the current active approval',
        );
      }

      discussionForumApproval.status = dto.status;
      discussionForumApproval.comment = dto.comment;
      discussionForumApproval.approved_at = new Date();

      if (dto.status === StatusApproval.APPROVED) {
        await this.activateNextSequence(
          discussionForumApproval.discussion_forum.id,
          discussionForumApproval.sequence,
        );
      }

      const savedApproval = await this.discussionForumApprovalRepository.save(
        discussionForumApproval,
      );

      await this.updateAllStatus(discussionForumApproval, savedApproval.status);

      delete savedApproval.id;
      await this.approvalHistoryService.save({ ...savedApproval });

      return { id, ...savedApproval };
    } catch (error) {
      console.error('Error:', error.message);
      throw error;
    }
  }

  private async activateNextSequence(
    forumId: string,
    currentSequence: number,
  ): Promise<void> {
    const nextApproval = await this.discussionForumApprovalRepository.findOne({
      where: {
        discussion_forum: { id: forumId },
        sequence: currentSequence + 1,
      },
    });

    if (nextApproval) {
      nextApproval.status = StatusApproval.WAITING_APPROVAL;
      await this.discussionForumApprovalRepository.save(nextApproval);
    }
  }

  async remove(id: string): Promise<void> {
    const approval = await this.findOne(id);
    if (!approval) {
      throw new NotFoundException(
        `Discussion Forum Approval with ID '${id}' not found`,
      );
    }
    await this.discussionForumApprovalRepository.remove(approval);
  }

  async saveBulk(approvals: DiscussionForumApproval[]) {
    return this.discussionForumApprovalRepository.save(approvals);
  }

  private validateUpdateStatus(
    id: string,
    discussionForumApproval: DiscussionForumApproval,
  ): void {
    if (!discussionForumApproval) {
      throw new ForbiddenException(
        'You are not authorized to update this approval',
      );
    }

    if (!discussionForumApproval.discussion_forum) {
      throw new NotFoundException(
        `Discussion Forum not found for approval ID '${id}'`,
      );
    }

    if (discussionForumApproval.status !== StatusApproval.WAITING_APPROVAL) {
      throw new BadRequestException(
        `The Status approval is ${discussionForumApproval.status}, cannot update status`,
      );
    }
  }

  private async updateAllStatus(
    discussionForumApproval: DiscussionForumApproval,
    status: StatusApproval,
  ) {
    if (status === StatusApproval.REJECTED) {
      await this.discussionForumService.updateForumEmployeeStatus(
        discussionForumApproval.discussion_forum.id,
        discussionForumApproval.lhpp.id,
        discussionForumApproval.employee.id,
        DiscussionForumEmployeeStatus.HISTORY_REJECTED,
      );
      await this.discussionForumService.updateForumStatus(
        discussionForumApproval.discussion_forum,
        DiscussionForumEmployeeStatus.HISTORY_REJECTED,
        DiscussionForumStatus.REJECTED,
      );
    } else {
      const approvalsSingleLhpp = await this.getApprovals(
        discussionForumApproval.employee_id,
        discussionForumApproval.discussion_forum_id,
        discussionForumApproval.lhpp_id,
      );

      const forumEmployeeStatus =
        await this.discussionForumService.updateForumEmployeeStatus(
          discussionForumApproval.discussion_forum.id,
          discussionForumApproval.lhpp.id,
          discussionForumApproval.employee.id,
          this.validateAllapproved(approvalsSingleLhpp)
            ? DiscussionForumEmployeeStatus.HISTORY_APPROVED
            : DiscussionForumEmployeeStatus.WAITING_APPROVAL,
        );

      const lhpps = await this.ethicsLhppService.getLhppByForumId(
        discussionForumApproval.discussion_forum.id,
      );
      const approvalsManyLhpp: DiscussionForumApproval[] = [];
      for (const lhpp of lhpps) {
        approvalsManyLhpp.push(...lhpp.forum_approvals);
      }

      await this.discussionForumService.updateForumStatus(
        discussionForumApproval.discussion_forum,
        DiscussionForumEmployeeStatus.HISTORY_APPROVED,
        this.validateAllapproved(approvalsManyLhpp)
          ? DiscussionForumStatus.DONE
          : DiscussionForumStatus.WAITING_APPROVAL,
      );

      if (
        forumEmployeeStatus &&
        forumEmployeeStatus.status ===
          DiscussionForumEmployeeStatus.HISTORY_APPROVED
      ) {
        await this.sanctionService.create({
          discussion_forum_id: discussionForumApproval.discussion_forum.id,
          ethics_lhpp_id: discussionForumApproval.lhpp.id,
          employee_id: discussionForumApproval.employee.id,
        });
      }
    }
  }

  async getApprovals(
    employeeId: string,
    forumId: string,
    lhppId: string,
  ): Promise<DiscussionForumApproval[]> {
    return this.discussionForumApprovalRepository.find({
      where: {
        employee_id: employeeId,
        discussion_forum_id: forumId,
        lhpp_id: lhppId,
      },
    });
  }

  private validateAllapproved(approvals: DiscussionForumApproval[]): boolean {
    return approvals.every(
      (approvalStatus) => approvalStatus.status === StatusApproval.APPROVED,
    );
  }
}
