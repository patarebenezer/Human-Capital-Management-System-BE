import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';
import { eventNames } from 'src/shared/utils/constant';
import {
  DiscussionForumEmployeeStatus,
  DiscussionForumStatus,
} from 'src/shared/utils/enum';
import { Repository } from 'typeorm';
import { DiscussionForumService } from '../discussion-forum/discussion-forum.service';
import { DiscussionForum } from '../discussion-forum/entities/discussion-forum.entity';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { EthicsLhpp } from '../ethics-lhpp/entities/ethics-lhpp.entity';
import { EthicsLhppService } from '../ethics-lhpp/ethics-lhpp.service';
import { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { UpdateRecommendationDto } from './dto/update-recommendation.dto';
import { ForumRecommendation } from './entities/forum-recommendation.entity';

@Injectable()
export class DiscussionForumRecommendationService {
  constructor(
    @InjectRepository(ForumRecommendation)
    private readonly forumRecommendationRepo: Repository<ForumRecommendation>,
    private readonly discussionForumService: DiscussionForumService,
    private readonly lhppService: EthicsLhppService,
    private readonly employeeService: EmployeeService,
    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
    private readonly eventEmitter: EventEmitter2,
  ) {}
  async findOneById(id: string): Promise<ForumRecommendation> {
    return this.forumRecommendationRepo.findOne({ where: { id } });
  }

  async createRecommendations(
    forumId: string,
    file: Express.Multer.File,
    createDto: CreateRecommendationDto,
  ) {
    try {
      const { forum, lhpp, employee } = await this.validate(
        forumId,
        createDto.lhpp.id,
        createDto.employee.id,
      );

      const createdForumRecommendation = this.forumRecommendationRepo.create({
        ...createDto,
        discussion_forum: forum,
        lhpp,
        employee,
      });

      const savedRecommendation = await this.forumRecommendationRepo.save(
        createdForumRecommendation,
      );

      if (file) {
        const fileUrl = await this.minioService.uploadFile(file);
        savedRecommendation.attachment_clarification = fileUrl;
        await this.forumRecommendationRepo.save(savedRecommendation);
      }

      await this.discussionForumService.updateForumEmployeeStatus(
        forumId,
        createDto.lhpp.id,
        createDto.employee.id,
        DiscussionForumEmployeeStatus.HISTORY_NOT_SENT,
      );

      await this.discussionForumService.updateForumStatus(
        forum,
        DiscussionForumEmployeeStatus.HISTORY_NOT_SENT,
        DiscussionForumStatus.WAITING_HISTORY,
      );

      if (employee?.email) {
        this.eventEmitter.emit(eventNames.forumRecommendationSend, {
          employee,
          file,
        });
      }

      return this.findOneById(savedRecommendation.id);
    } catch (error) {
      console.error('Error:', error.message);
      throw error;
    }
  }

  async updateRecommendations(
    forumId: string,
    recommendationId: string,
    updateDto: UpdateRecommendationDto,
  ) {
    try {
      const recommendation = await this.forumRecommendationRepo.findOne({
        where: { id: recommendationId },
      });
      if (!recommendation) {
        throw new NotFoundException(
          `Forum Recommendation with ID '${recommendationId}' not found`,
        );
      }

      const { forum, lhpp, employee } = await this.validate(
        forumId,
        updateDto.lhpp.id,
        updateDto.employee.id,
      );

      const createdForumRecommendation = this.forumRecommendationRepo.create({
        ...updateDto,
        discussion_forum: forum,
        lhpp,
        employee,
        id: recommendation.id,
      });

      const savedRecommendation = await this.forumRecommendationRepo.save(
        createdForumRecommendation,
      );

      return this.findOneById(savedRecommendation.id);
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
}
