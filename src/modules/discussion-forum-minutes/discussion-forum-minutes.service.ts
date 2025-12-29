import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';
import {
  DiscussionForumEmployeeStatus,
  DiscussionForumStatus,
  StatusApproval,
} from 'src/shared/utils/enum';
import { Repository } from 'typeorm';
import { DiscussionForumApprovalService } from '../discussion-forum-approval/discussion-forum-approval.service';
import { DiscussionForumApproval } from '../discussion-forum-approval/entities/discussion-forum-approval.entity';
import { DiscussionForumService } from '../discussion-forum/discussion-forum.service';
import { DiscussionForum } from '../discussion-forum/entities/discussion-forum.entity';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { EthicsLhpp } from '../ethics-lhpp/entities/ethics-lhpp.entity';
import { EthicsLhppService } from '../ethics-lhpp/ethics-lhpp.service';
import { CreateMinutesDto } from './dto/create-minutes.dto';
import { UpdateMinutesDto } from './dto/update-minutes.dto';
import { ForumMinutes } from './entities/forum-minutes.entity';

@Injectable()
export class DiscussionForumMinutesService {
  constructor(
    @InjectRepository(ForumMinutes)
    private readonly forumMinutesRepo: Repository<ForumMinutes>,
    private readonly discussionForumService: DiscussionForumService,
    private readonly lhppService: EthicsLhppService,
    private readonly employeeService: EmployeeService,
    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
    private readonly forumApprovalService: DiscussionForumApprovalService,
  ) {}
  async findOneById(id: string): Promise<ForumMinutes> {
    return this.forumMinutesRepo.findOne({ where: { id } });
  }
  async createMinutes(
    file: Express.Multer.File,
    forumId: string,
    createDto: CreateMinutesDto,
  ) {
    try {
      const { forum, lhpp, employee } = await this.validate(
        forumId,
        createDto.lhpp.id,
        createDto.employee.id,
      );

      const createdForumMinutes = this.forumMinutesRepo.create({
        ...createDto,
        discussion_forum: forum,
        lhpp,
        employee,
      });

      if (file) {
        const fileUrl = await this.minioService.uploadFile(file);
        createdForumMinutes.minutes_file_path = fileUrl;
      }

      const savedForumMinutes =
        await this.forumMinutesRepo.save(createdForumMinutes);

      await this.discussionForumService.updateForumEmployeeStatus(
        forumId,
        createDto.lhpp.id,
        createDto.employee.id,
        DiscussionForumEmployeeStatus.WAITING_APPROVAL,
      );

      await this.discussionForumService.updateForumStatus(
        forum,
        DiscussionForumEmployeeStatus.WAITING_APPROVAL,
        DiscussionForumStatus.WAITING_APPROVAL,
      );

      return this.findOneById(savedForumMinutes.id);
    } catch (error) {
      console.error('Error:', error.message);
      throw error;
    }
  }

  async updateMinutes(
    file: Express.Multer.File,
    forumId: string,
    minutesId: string,
    updateDto: UpdateMinutesDto,
  ) {
    try {
      const minutes = await this.forumMinutesRepo.findOne({
        where: { id: minutesId },
      });
      if (!minutes)
        throw new NotFoundException(
          `Forum Minutes with ID '${minutesId}' not found`,
        );

      const { forum, lhpp, employee } = await this.validate(
        forumId,
        updateDto.lhpp.id,
        updateDto.employee.id,
      );

      const createdForumMinutes = this.forumMinutesRepo.create({
        ...updateDto,
        discussion_forum: forum,
        lhpp,
        employee,
        id: minutes.id,
      });

      if (file) {
        const fileUrl = await this.minioService.uploadFile(file);
        createdForumMinutes.minutes_file_path = fileUrl;
      }

      const savedForumMinutes =
        await this.forumMinutesRepo.save(createdForumMinutes);

      await this.discussionForumService.updateForumEmployeeStatus(
        forumId,
        updateDto.lhpp.id,
        updateDto.employee.id,
        DiscussionForumEmployeeStatus.WAITING_APPROVAL,
      );

      await this.discussionForumService.updateForumStatus(
        forum,
        DiscussionForumEmployeeStatus.WAITING_APPROVAL,
        DiscussionForumStatus.WAITING_APPROVAL,
      );

      await this.updateForumApprovalStatus(
        forumId,
        updateDto.lhpp.id,
        updateDto.employee.id,
      );

      return this.findOneById(savedForumMinutes.id);
    } catch (error) {
      console.error('Error:', error.message);
      throw error;
    }
  }

  private async validate(
    forumId: string,
    lhppId: string,
    employeeId: string,
  ): Promise<{ forum: DiscussionForum; lhpp: EthicsLhpp; employee: Employee }> {
    if (!isUUID(forumId))
      throw new BadRequestException(
        `Invalid UUID format for Forum ID '${forumId}'`,
      );
    if (!isUUID(lhppId))
      throw new BadRequestException(
        `Invalid UUID format for LHPP ID '${lhppId}'`,
      );
    if (!isUUID(employeeId))
      throw new BadRequestException(
        `Invalid UUID format for Employee ID '${employeeId}'`,
      );
    const [forum, lhpp, employee] = await Promise.all([
      this.discussionForumService.findOneById(forumId),
      this.lhppService.findOne(lhppId),
      this.employeeService.findById(employeeId),
    ]);

    if (!forum) {
      throw new NotFoundException(
        `Discussion Forum with ID '${forumId}' not found`,
      );
    }

    if (!lhpp) {
      throw new NotFoundException(`LHPP with ID '${lhppId}' not found`);
    }

    if (!employee) {
      throw new NotFoundException(`Employee with ID '${employeeId}' not found`);
    }

    return { forum, lhpp, employee };
  }

  private async updateForumApprovalStatus(
    forumId: string,
    lhppId: string,
    employeeId: string,
  ): Promise<void> {
    const approvals = await this.forumApprovalService.getApprovals(
      employeeId,
      forumId,
      lhppId,
    );

    const preUpdateApprovals: DiscussionForumApproval[] = [];

    for (const approval of approvals) {
      preUpdateApprovals.push({
        ...approval,
        approved_at: null,
        status: StatusApproval.WAITING_APPROVAL,
      });
    }

    await this.forumApprovalService.saveBulk(preUpdateApprovals);
  }
}
