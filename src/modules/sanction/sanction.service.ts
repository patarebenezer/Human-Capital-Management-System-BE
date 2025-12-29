import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { IPaginationMeta } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { ICurrentUser } from 'src/shared/interface/current-user.interface';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';
import { jenisKantor } from 'src/shared/utils/constant';
import {
  ApproverPosition,
  ConsequenceCategory,
  JobCode,
  SanctionCategory,
  SanctionOrderOptions,
  SanctionStatus,
  SettingKeyEnum,
  SortOrder,
  StatusApproval,
  UserRole,
} from 'src/shared/utils/enum';
import {
  Brackets,
  DataSource,
  EntityManager,
  Repository,
  SelectQueryBuilder,
  WhereExpressionBuilder,
} from 'typeorm';
import { ForumMinutes } from '../discussion-forum-minutes/entities/forum-minutes.entity';
import { ForumRecommendation } from '../discussion-forum-recommendation/entities/forum-recommendation.entity';
import { DiscussionForumService } from '../discussion-forum/discussion-forum.service';
import { DiscussionForum } from '../discussion-forum/entities/discussion-forum.entity';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { EthicsLhpp } from '../ethics-lhpp/entities/ethics-lhpp.entity';
import { EthicsLhppService } from '../ethics-lhpp/ethics-lhpp.service';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { OffboardingClaimsService } from '../offboarding-claims/offboarding-claims.service';
import { SanctionApproval } from '../sanction-approval/entities/sanction-approval.entity';
import { Setting } from '../settings/entities/setting.entity';
import { SettingService } from '../settings/setting.service';
import { ChangeStatusSanctionDto } from './dto/change-status-sanction.dto';
import { CreateSanctionDto } from './dto/create-sanction.dto';
import { FindSanctionDto } from './dto/find-sanction.dto';
import { ReleaseSanctionDto } from './dto/release-sanction.dto';
import { SubmitSanctionDto } from './dto/submit-sanction.dto';
import { Sanction } from './entities/sanction.entity';
import { SanctionDocumentType } from './type/sanction-document.type';

@Injectable()
export class SanctionService {
  constructor(
    @InjectRepository(Sanction)
    private readonly sanctionRepository: Repository<Sanction>,
    private readonly dataSource: DataSource,
    @Inject(forwardRef(() => EthicsLhppService))
    private readonly ethicsLhppService: EthicsLhppService,
    @Inject(forwardRef(() => EmployeeService))
    private readonly employeeService: EmployeeService,
    private readonly discussionForumService: DiscussionForumService,
    private readonly settingService: SettingService,
    @Inject(forwardRef(() => HcEmployeeService))
    private readonly hcEmployeeService: HcEmployeeService,
    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
    private readonly offboardingClaimsServices: OffboardingClaimsService,
  ) {}

  private applySorting(
    queryBuilder: SelectQueryBuilder<Sanction>,
    order: SanctionOrderOptions = SanctionOrderOptions.FORUM_DATE,
    sort: SortOrder = SortOrder.DESC,
  ): void {
    const orderFieldMap: Record<SanctionOrderOptions, string> = {
      [SanctionOrderOptions.FORUM_DATE]: 'discussion_forum.schedule_at',
      [SanctionOrderOptions.FORUM_NAME]: 'discussion_forum.name',
      [SanctionOrderOptions.NIK]: 'employee.short_nik',
      [SanctionOrderOptions.NAME]: 'employee.name',
      [SanctionOrderOptions.SANCTION]: 'sanction.sanction_category',
    };

    queryBuilder.orderBy(orderFieldMap[order], sort);
  }

  private async applyFilters(
    queryBuilder: SelectQueryBuilder<Sanction>,
    query: FindSanctionDto,
    currentUser: ICurrentUser,
  ): Promise<void> {
    if (query.search) {
      const search = `%${query.search.trim()}%`;
      queryBuilder.andWhere(
        new Brackets((qb: WhereExpressionBuilder) => {
          qb.where('employee.short_nik ILIKE :search', { search }).orWhere(
            'employee.name ILIKE :search',
            { search },
          );
        }),
      );
    }

    if (query.forum_name) {
      queryBuilder.andWhere('discussion_forum.name ILIKE :forum_name', {
        forum_name: `%${query.forum_name}%`,
      });
    }

    if (query.forum_date) {
      queryBuilder.andWhere('discussion_forum.schedule_at = :forum_date', {
        forum_date: query.forum_date,
      });
    }

    if (query.status) {
      queryBuilder.andWhere('sanction.status = :status', {
        status: query.status,
      });
    }

    if (query.sanction) {
      queryBuilder.andWhere('recommendations.sanction = :sanction', {
        sanction: query.sanction,
      });
    }

    if (currentUser.role === UserRole.ADMW) {
      const jobGradeCodesRegional = await this.getJobGradeCodesRegional();
      queryBuilder
        .innerJoin('sanction.employee', 'e')
        .andWhere('e.payroll_area_code = :region', {
          region: currentUser.payroll_area_code,
        })
        .andWhere('e.grade_code IN (:...jobGradeCodesRegional)', {
          jobGradeCodesRegional,
        });
    } else if (currentUser.role !== UserRole.ADMP) {
      queryBuilder
        .innerJoin('sanction.approvals', 'a')
        .innerJoin('a.employee', 'e')
        .andWhere('e.short_nik = :short_nik', {
          short_nik: currentUser.short_nik,
        });
    }
  }

  async create(dto: CreateSanctionDto): Promise<Sanction> {
    try {
      const employee = await this.employeeService.findById(dto.employee_id);
      if (!employee) {
        throw new NotFoundException(
          `Employee with ID ${dto.employee_id} not found`,
        );
      }

      const ethicsLhpp = await this.ethicsLhppService.findOne(
        dto.ethics_lhpp_id,
      );
      if (!ethicsLhpp) {
        throw new NotFoundException(
          `Ethics LHPP with ID ${dto.ethics_lhpp_id} not found`,
        );
      }

      const discussionForum = await this.discussionForumService.findOneById(
        dto.discussion_forum_id,
      );
      if (!discussionForum) {
        throw new NotFoundException(
          `Discussion Forum with ID ${dto.discussion_forum_id} not found`,
        );
      }

      const createdSanction = this.sanctionRepository.create({
        employee,
        lhpp: ethicsLhpp,
        discussion_forum: discussionForum,
      });

      return this.sanctionRepository.save(createdSanction);
    } catch (error) {
      console.error('Error:', error.message);
      throw error;
    }
  }

  async createBulk(forumId: string): Promise<Sanction[]> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const forum = await this.discussionForumService.findOneById(forumId);

      const createdSanctions: Sanction[] = await this.createSanctions(
        queryRunner.manager,
        forum,
      );

      await queryRunner.manager.save(Sanction, createdSanctions);
      await queryRunner.commitTransaction();
      return createdSanctions;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error:', error.message);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async createApprovals(
    id: string,
    submitDto: SubmitSanctionDto,
    files: SanctionDocumentType,
    agata: AgataHeaders,
    isResubmit = false,
  ): Promise<Sanction> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const sanction = await this.sanctionRepository.findOne({
        where: { id },
        relations: ['discussion_forum', 'employee', 'lhpp', 'approvals'],
      });

      if (!sanction)
        throw new NotFoundException(`Sanction with ID ${id} not found`);

      const forum = await this.discussionForumService.findOneById(
        sanction.discussion_forum.id,
      );

      if (!forum) throw new NotFoundException('Forum not found');

      let createdSanctionApprovals: SanctionApproval[] = [];
      if (!isResubmit)
        createdSanctionApprovals = await this.setSanctionApprovals(
          queryRunner.manager,
          sanction.employee,
          sanction.discussion_forum,
          sanction.lhpp,
          agata,
        );

      const recommendation = await queryRunner.manager.findOneBy(
        ForumRecommendation,
        {
          discussion_forum_id: forum.id,
          lhpp_id: sanction.lhpp.id,
          employee_id: sanction.employee.id,
        },
      );

      if (!recommendation)
        throw new NotFoundException(
          `Recommendation with Employee ID ${sanction.employee.id} not found`,
        );

      recommendation.sanction = submitDto.sanction;
      recommendation.consequence = submitDto.consequence;

      if (isResubmit)
        for (const approval of sanction.approvals) {
          createdSanctionApprovals.push({
            ...approval,
            status: StatusApproval.WAITING_APPROVAL,
            approved_at: null,
          });
        }

      await Promise.all([
        await queryRunner.manager.save(ForumRecommendation, recommendation),
        await queryRunner.manager.save(
          SanctionApproval,
          createdSanctionApprovals,
        ),
      ]);

      const createdSanction = queryRunner.manager.create(Sanction, {
        id,
        approvals: createdSanctionApprovals,
        employee: sanction.employee,
        lhpp: sanction.lhpp,
        discussion_forum: forum,
        status: SanctionStatus.WAITING_APPROVAL,
        comment: submitDto.comment,
      });

      const [fileSanctionUrl, fileCompanyLossUrl] = await Promise.all([
        this.uploadFileIfExists(
          files.file_sanction?.[0] as Express.Multer.File,
        ),
        this.uploadFileIfExists(
          files.file_company_loss?.[0] as Express.Multer.File,
        ),
      ]);

      if (fileSanctionUrl) {
        createdSanction.sanction_file_path = fileSanctionUrl;
      }

      if (fileCompanyLossUrl) {
        createdSanction.company_loss_file_path = fileCompanyLossUrl;
      }

      await queryRunner.manager.save(Sanction, createdSanction);
      await queryRunner.commitTransaction();
      return createdSanction;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error:', error.message);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async release(
    id: string,
    releaseSanctionDto: ReleaseSanctionDto,
    files: SanctionDocumentType,
  ): Promise<Sanction> {
    try {
      const sanction = await this.sanctionRepository.findOne({
        where: { id },
      });

      if (!sanction)
        throw new NotFoundException(`Sanction with ID ${id} not found`);

      const [fileSanctionUrl, fileCompanyLossUrl] = await Promise.all([
        this.uploadFileIfExists(
          files.file_sanction?.[0] as Express.Multer.File,
        ),
        this.uploadFileIfExists(
          files.file_company_loss?.[0] as Express.Multer.File,
        ),
      ]);

      if (fileSanctionUrl) {
        sanction.sanction_file_path = fileSanctionUrl;
      }

      if (fileCompanyLossUrl) {
        sanction.company_loss_file_path = fileCompanyLossUrl;
      }

      sanction.letter_number = releaseSanctionDto.letter_number;
      sanction.status = SanctionStatus.SAVED_SANCTION;

      const result = await this.sanctionRepository.save(sanction);

      if (result.status === SanctionStatus.SAVED_SANCTION) {
        await this.createOffboardingClaims(sanction);
      }

      return result;
    } catch (error) {
      console.error('Error:', error.message);
      throw error;
    }
  }

  async findByNikAndStatusApproved(shortNik: string): Promise<Sanction | null> {
    const sanction = await this.sanctionRepository
      .createQueryBuilder('sanction')
      .leftJoinAndSelect('sanction.employee', 'employee')
      .where('employee.short_nik = :shortNik', { shortNik })
      .andWhere('sanction.status = :status', {
        status: SanctionStatus.SAVED_SANCTION,
      })
      .orderBy('sanction.created_at', 'DESC')
      .getOne();

    if (!sanction) return null;

    const result = await this.findOne(sanction.id);
    const recommendation = result['recommendation'] as ForumRecommendation;
    const maxCompanyLossSetting = await this.settingService.findOneByKey(
      SettingKeyEnum.MAX_TOTAL_COMPANY_LOSS,
    );
    const groupingSequence = Object.values(
      ConsequenceCategory as unknown as string,
    );

    if (
      Number(recommendation.actual_material_loss) >
        Number(maxCompanyLossSetting.value) ||
      groupingSequence.includes(recommendation.consequence) ||
      recommendation.sanction === SanctionCategory.URGENTLAYOFFS
    ) {
      return result;
    }

    return null;
  }

  private async getPaginatedSanctionIds(
    query: FindSanctionDto,
    currentUser: ICurrentUser,
  ): Promise<number[]> {
    const idQb = this.sanctionRepository
      .createQueryBuilder('sanction')
      .leftJoin('sanction.lhpp', 'ethics_lhpp')
      .leftJoin('sanction.discussion_forum', 'discussion_forum')
      .leftJoin('sanction.employee', 'employee');

    await this.applyFilters(idQb, query, currentUser);
    this.applySorting(idQb, query.order, query.sort);

    idQb
      .select(['sanction.id'])
      .skip((query.page - 1) * query.limit)
      .take(query.limit);

    const idsRaw = await idQb.getRawMany();
    return idsRaw.map((row) => row.sanction_id);
  }

  private async getSanctionsWithRelations(
    sanctionIds: number[],
    query: FindSanctionDto,
    currentUser: ICurrentUser,
  ): Promise<Sanction[]> {
    const queryBuilder = this.sanctionRepository
      .createQueryBuilder('sanction')
      .leftJoin('sanction.lhpp', 'ethics_lhpp')
      .leftJoin('sanction.discussion_forum', 'discussion_forum')
      .leftJoin('sanction.employee', 'employee')
      .leftJoin('employee.forum_recommendations', 'recommendations')
      .leftJoin('recommendations.lhpp', 'lhpp')
      .leftJoin('recommendations.discussion_forum', 'forum')
      .leftJoin('recommendations.employee', 'recommendations_employee')
      .addSelect([
        'ethics_lhpp.id',
        'discussion_forum.id',
        'discussion_forum.name',
        'discussion_forum.schedule_at',
        'recommendations.id',
        'recommendations.sanction',
        'recommendations.consequence',
        'employee.id',
        'employee.short_nik',
        'employee.name',
        'lhpp.id',
        'forum.id',
        'recommendations_employee.id',
      ])
      .where('sanction.id IN (:...ids)', { ids: sanctionIds })
      .skip((query.page - 1) * query.limit)
      .take(query.limit);

    await this.applyFilters(queryBuilder, query, currentUser);

    const sanctions = await queryBuilder.getMany();

    sanctions.forEach((sanction) => {
      const lhppId = sanction.lhpp?.id;
      const forumId = sanction.discussion_forum?.id;

      const recommendations = sanction.employee?.forum_recommendations || [];

      let matchedRecommendation = recommendations.find(
        (rec) =>
          rec.lhpp?.id === lhppId && rec.discussion_forum?.id === forumId,
      );

      if (!matchedRecommendation) {
        matchedRecommendation =
          recommendations.find(
            (rec) => !rec.lhpp?.id && rec.discussion_forum?.id === forumId,
          ) || new ForumRecommendation();
      }

      sanction.employee['recommendation'] = matchedRecommendation;
      delete sanction.employee.forum_recommendations;
    });

    return sanctions;
  }

  private async countSanctions(
    query: FindSanctionDto,
    currentUser: ICurrentUser,
  ): Promise<number> {
    const countQb = this.sanctionRepository
      .createQueryBuilder('sanction')
      .leftJoin('sanction.lhpp', 'ethics_lhpp')
      .leftJoin('sanction.discussion_forum', 'discussion_forum')
      .leftJoin('sanction.employee', 'employee')
      .skip((query.page - 1) * query.limit)
      .take(query.limit);

    await this.applyFilters(countQb, query, currentUser);

    return countQb.getCount();
  }

  private transformSanctionItems(items: Sanction[]): Sanction[] {
    for (const item of items) {
      const recommendation = item.employee?.['recommendation'] ?? {};
      item['recommendation'] = recommendation;

      if (recommendation) {
        delete recommendation.discussion_forum;
        delete recommendation.lhpp;
      }

      delete item.employee['recommendation'];
    }
    return items;
  }

  async findAll(
    query: FindSanctionDto,
    currentUser: ICurrentUser,
  ): Promise<{ items: Sanction[]; meta: IPaginationMeta }> {
    const sanctionIds = await this.getPaginatedSanctionIds(query, currentUser);

    if (sanctionIds.length === 0) {
      return {
        items: [],
        meta: {
          totalItems: 0,
          itemCount: 0,
          itemsPerPage: query.limit,
          totalPages: 0,
          currentPage: query.page,
        },
      };
    }

    const [items, totalItems] = await Promise.all([
      this.getSanctionsWithRelations(sanctionIds, query, currentUser),
      this.countSanctions(query, currentUser),
    ]);

    const transformedItems = this.transformSanctionItems(items);

    const meta = {
      totalItems,
      itemCount: transformedItems.length,
      itemsPerPage: query.limit,
      totalPages: Math.ceil(totalItems / query.limit),
      currentPage: query.page,
    };

    return {
      items: transformedItems,
      meta,
    };
  }

  async findOne(id: string): Promise<Sanction> {
    if (!isUUID(id)) {
      throw new NotFoundException('ID must be a valid UUID format');
    }

    const queryBuilder = this.sanctionRepository
      .createQueryBuilder('sanction')
      .leftJoinAndSelect('sanction.lhpp', 'ethics_lhpp')
      .leftJoin('sanction.discussion_forum', 'discussion_forum')
      .leftJoinAndSelect('sanction.employee', 'employee')
      .leftJoin('sanction.approvals', 'approvals')
      .leftJoinAndSelect('sanction.approval_histories', 'approval_histories')
      .leftJoin('approvals.employee', 'approvals_employee')
      .leftJoinAndSelect(
        'approval_histories.employee',
        'approval_histories_employee',
      )
      .leftJoinAndSelect('employee.forum_recommendations', 'recommendations')
      .leftJoin('recommendations.lhpp', 'lhpp')
      .leftJoin('recommendations.discussion_forum', 'forum')
      .leftJoinAndSelect(
        'employee.forum_minutes',
        'minutes',
        'minutes.discussion_forum = discussion_forum.id AND minutes.lhpp = ethics_lhpp.id AND minutes.employee = employee.id',
      )
      .leftJoin('minutes.discussion_forum', 'minutes_discussion_forum')
      .leftJoin('minutes.lhpp', 'minutes_lhpp')
      .leftJoin('minutes.employee', 'minutes_employee')
      .addSelect([
        'discussion_forum.id',
        'discussion_forum.schedule_at',
        'discussion_forum.schedule_time',
        'lhpp.id',
        'forum.id',
        'approvals.id',
        'approvals.position',
        'approvals.sequence',
        'approvals.status',
        'approvals.comment',
        'approvals.approved_at',
        'approvals_employee.id',
        'approvals_employee.short_nik',
        'approvals_employee.name',
        'approvals_employee.position_name',
        'minutes_discussion_forum.id',
        'minutes_lhpp.id',
        'minutes_employee.id',
      ])
      .where('sanction.id = :id', { id })
      .orderBy('approvals.sequence', SortOrder.ASC);

    const sanction = await queryBuilder.getOne();

    if (!sanction) {
      throw new NotFoundException('Sanction not found');
    }

    const lhppId = sanction.lhpp?.id;
    const forumId = sanction.discussion_forum?.id;
    const recommendations = sanction.employee?.forum_recommendations || [];

    let matchedRecommendation = recommendations.find(
      (rec) => rec.lhpp?.id === lhppId && rec.discussion_forum?.id === forumId,
    );

    if (!matchedRecommendation) {
      matchedRecommendation =
        recommendations.find(
          (rec) => !rec.lhpp?.id && rec.discussion_forum?.id === forumId,
        ) || new ForumRecommendation();
    }

    sanction['recommendation'] = matchedRecommendation;

    const forum_minutes =
      sanction.employee?.forum_minutes?.find(
        (minute) =>
          minute.discussion_forum.id === forumId &&
          minute.lhpp.id === lhppId &&
          minute.employee.id === sanction.employee.id,
      ) || new ForumMinutes();

    sanction.minutes_file_path = forum_minutes.minutes_file_path;

    if (sanction['recommendation']) {
      delete sanction['recommendation'].discussion_forum;
      delete sanction['recommendation'].lhpp;
    }

    delete sanction.employee.forum_recommendations;

    return sanction;
  }

  async findExistingSanction(
    employeeId: string,
    forumId: string,
  ): Promise<Sanction> {
    const sanction = await this.sanctionRepository.findOne({
      where: {
        employee: { id: employeeId },
        discussion_forum: { id: forumId },
      },
      relations: ['employee', 'discussion_forum'],
    });

    return sanction;
  }

  async changeStatusSanction(
    id: string,
    dto: ChangeStatusSanctionDto,
  ): Promise<Sanction> {
    await this.sanctionRepository.update(id, dto);
    return await this.sanctionRepository.findOne({
      where: { id },
    });
  }

  private async createSanctions(
    manager: EntityManager,
    forum: DiscussionForum,
  ): Promise<Sanction[]> {
    const createdSanctions: Sanction[] = [];
    for (const lhpp of forum.lhpps) {
      for (const employee of lhpp.employees) {
        const createdSanction = manager.create(Sanction, {
          employee,
          lhpp,
          discussion_forum: forum,
        });
        createdSanctions.push(createdSanction);
      }
    }

    return createdSanctions;
  }

  private notFoundValidate<T>(data: T[], label = 'Value'): void {
    if (data.length === 0)
      throw new NotFoundException(`${label} not found in setting data`);
  }

  private async createSanctionApprovalCentrals(
    manager: EntityManager,
    employee: Employee,
    forum: DiscussionForum,
    lhpp: EthicsLhpp,
    agata: AgataHeaders,
  ): Promise<SanctionApproval[]> {
    const createdSanctionApprovals: SanctionApproval[] = [];
    const [jobGradeCentralHigher, jobGradeCentralLower] = await Promise.all([
      this.settingService.findByKey(
        SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_CENTRAL_HIGHER,
      ),
      this.settingService.findByKey(
        SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_CENTRAL_LOWER,
      ),
    ]);

    this.notFoundValidate<Setting>(
      jobGradeCentralHigher,
      'Allowed Job Grade Central Higher',
    );
    this.notFoundValidate<Setting>(
      jobGradeCentralLower,
      'Allowed Job Grade Central Lower',
    );

    const jobGradeHighers = jobGradeCentralHigher.map((item) => item.value);
    const jobGradeLowers = jobGradeCentralLower.map((item) => item.value);
    for (const position of Object.values(ApproverPosition))
      switch (position) {
        case ApproverPosition.SECRETARY:
          {
            const gradeGroups = [
              {
                sequence: 0,
                grades: jobGradeHighers,
                settingKey: SettingKeyEnum.DIVISION_HEAD_HC_POSITION_CODE,
              },
              {
                sequence: 0,
                grades: jobGradeLowers,
                settingKey: SettingKeyEnum.DEPARTMENT_HEAD_HI_POSITION_CODE,
              },
            ];

            const approverWithPosition = await this.setPositionAndApprover(
              manager,
              employee,
              position,
              gradeGroups,
              agata,
            );
            createdSanctionApprovals.push(...approverWithPosition);
          }
          break;
        case ApproverPosition.MEMBER:
          {
            const gradeGroups = [
              {
                sequence: 1,
                grades: jobGradeHighers,
                settingKey: SettingKeyEnum.HC_DIRECTOR_POSITION_CODE,
              },
              {
                sequence: 2,
                grades: jobGradeHighers,
                settingKey: SettingKeyEnum.LEGAL_DIRECTOR_POSITION_CODE,
              },
              {
                sequence: 1,
                grades: jobGradeLowers,
                settingKey: SettingKeyEnum.DIVISION_HEAD_HC_POSITION_CODE,
              },
              {
                sequence: 2,
                grades: jobGradeLowers,
                settingKey: SettingKeyEnum.DIVISION_HEAD_LEGAL_POSITION_CODE,
              },
            ];

            const approverWithPosition = await this.setPositionAndApprover(
              manager,
              employee,
              position,
              gradeGroups,
              agata,
            );
            createdSanctionApprovals.push(...approverWithPosition);
          }
          break;
        case ApproverPosition.LEADER:
          {
            const gradeGroups = [
              {
                sequence: 3,
                grades: jobGradeHighers,
                settingKey: SettingKeyEnum.PRESIDENT_DIRECTOR_POSITION_CODE,
              },
              {
                sequence: 3,
                grades: jobGradeLowers,
                settingKey: SettingKeyEnum.HC_DIRECTOR_POSITION_CODE,
              },
            ];

            const approverWithPosition = await this.setPositionAndApprover(
              manager,
              employee,
              position,
              gradeGroups,
              agata,
            );
            createdSanctionApprovals.push(...approverWithPosition);
          }
          break;
        case ApproverPosition.FINAL_DECISION:
          {
            const positionCode = await this.getPositionCodeFinalDecision(
              manager,
              forum,
              lhpp,
              employee,
              true,
            );
            const gradeGroups = [
              {
                sequence: 4,
                grades: jobGradeHighers,
                positionCode,
              },
              {
                sequence: 4,
                grades: jobGradeLowers,
                positionCode,
              },
            ];

            const approverWithPosition = await this.setPositionAndApprover(
              manager,
              employee,
              position,
              gradeGroups,
              agata,
            );
            createdSanctionApprovals.push(...approverWithPosition);
          }
          break;
      }

    return createdSanctionApprovals;
  }

  private async createSanctionApprovalRegionals(
    manager: EntityManager,
    employee: Employee,
    forum: DiscussionForum,
    lhpp: EthicsLhpp,
    agata: AgataHeaders,
  ): Promise<SanctionApproval[]> {
    const createdSanctionApprovals: SanctionApproval[] = [];
    const [jobGradeRegionalHigher, jobGradeRegionalLower] = await Promise.all([
      this.settingService.findByKey(
        SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_REGIONAL_HIGHER,
      ),
      this.settingService.findByKey(
        SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_REGIONAL_LOWER,
      ),
    ]);

    this.notFoundValidate<Setting>(
      jobGradeRegionalHigher,
      'Allowed Job Grade Regional Higher',
    );
    this.notFoundValidate<Setting>(
      jobGradeRegionalLower,
      'Allowed Job Grade Regional Lower',
    );

    const jobGradeHighers = jobGradeRegionalHigher.map((item) => item.value);
    const jobGradeLowers = jobGradeRegionalLower.map((item) => item.value);
    for (const position of Object.values(ApproverPosition))
      switch (position) {
        case ApproverPosition.SECRETARY:
          {
            const gradeGroups = [
              {
                sequence: 0,
                grades: jobGradeHighers,
                settingKey: SettingKeyEnum.DEPARTMENT_HEAD_HC_POSITION_CODE,
              },
              {
                sequence: 0,
                grades: jobGradeLowers,
                settingKey: SettingKeyEnum.DEPARTMENT_HEAD_HC_POSITION_CODE,
              },
            ];

            const approverWithPosition = await this.setPositionAndApprover(
              manager,
              employee,
              position,
              gradeGroups,
              agata,
            );
            createdSanctionApprovals.push(...approverWithPosition);
          }
          break;
        case ApproverPosition.MEMBER:
          {
            const gradeGroups = [
              {
                sequence: 1,
                grades: jobGradeHighers,
                settingKey:
                  SettingKeyEnum.DEPARTMENT_HEAD_RISK_OPERATION_POSITION_CODE,
              },
              {
                sequence: 1,
                grades: jobGradeLowers,
                settingKey:
                  SettingKeyEnum.DEPARTMENT_HEAD_RISK_OPERATION_POSITION_CODE,
              },
            ];

            const approverWithPosition = await this.setPositionAndApprover(
              manager,
              employee,
              position,
              gradeGroups,
              agata,
            );
            createdSanctionApprovals.push(...approverWithPosition);
          }
          break;
        case ApproverPosition.LEADER:
          {
            const positionCode = `${JobCode.PNW}${employee.branch_code}`;
            const gradeGroups = [
              {
                sequence: 2,
                grades: jobGradeHighers,
                positionCode,
              },
              {
                sequence: 2,
                grades: jobGradeLowers,
                positionCode,
              },
            ];

            const approverWithPosition = await this.setPositionAndApprover(
              manager,
              employee,
              position,
              gradeGroups,
              agata,
            );

            createdSanctionApprovals.push(...approverWithPosition);
          }
          break;
        case ApproverPosition.FINAL_DECISION:
          {
            const positionCode = await this.getPositionCodeFinalDecision(
              manager,
              forum,
              lhpp,
              employee,
              false,
            );
            const gradeGroups = [
              {
                sequence: 3,
                grades: jobGradeHighers,
                positionCode,
              },
              {
                sequence: 3,
                grades: jobGradeLowers,
                positionCode,
              },
            ];

            const approverWithPosition = await this.setPositionAndApprover(
              manager,
              employee,
              position,
              gradeGroups,
              agata,
            );
            createdSanctionApprovals.push(...approverWithPosition);
          }
          break;
      }

    return createdSanctionApprovals;
  }

  private async setPositionAndApprover(
    manager: EntityManager,
    employee: Employee,
    position: ApproverPosition,
    gradeGroups: {
      sequence: number;
      grades: string[];
      settingKey?: SettingKeyEnum;
      positionCode?: string;
    }[],
    agata: AgataHeaders,
  ): Promise<SanctionApproval[]> {
    const createdSanctionApprovals: SanctionApproval[] = [];
    for (const group of gradeGroups) {
      if (group.grades.includes(employee.grade_code)) {
        let settingKey: Setting;

        if (group.settingKey) {
          settingKey = await this.settingService.findOneByKey(group.settingKey);
          this.validateSettingData(settingKey, 'Position Code');
        }

        const positionCode = group.settingKey
          ? settingKey.value
          : group.positionCode;

        await this.getHcEmployees(positionCode, agata);

        const approver = await manager.findOneBy(Employee, {
          position_code: positionCode,
        });

        if (!approver) return [];

        createdSanctionApprovals.push(
          manager.create(SanctionApproval, {
            employee: approver,
            position,
            sequence: group.sequence,
          }),
        );
      }
    }
    return createdSanctionApprovals;
  }

  private async setSanctionApprovals(
    manager: EntityManager,
    employee: Employee,
    forum: DiscussionForum,
    lhpp: EthicsLhpp,
    agata: AgataHeaders,
  ): Promise<SanctionApproval[]> {
    const jobGradeRegionals: string[] = [];
    const [jobGradeRegionalHigher, jobGradeRegionalLower] = await Promise.all([
      this.settingService.findByKey(
        SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_REGIONAL_HIGHER,
      ),
      this.settingService.findByKey(
        SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_REGIONAL_LOWER,
      ),
    ]);

    jobGradeRegionals.push(
      ...this.getValuesSettingData(jobGradeRegionalHigher),
      ...this.getValuesSettingData(jobGradeRegionalLower),
    );
    if (
      employee.office_type_code === String(jenisKantor.PUSAT) ||
      (employee.office_type_code !== String(jenisKantor.PUSAT) &&
        !jobGradeRegionals.includes(employee.grade_code))
    ) {
      return this.createSanctionApprovalCentrals(
        manager,
        employee,
        forum,
        lhpp,
        agata,
      );
    } else {
      return this.createSanctionApprovalRegionals(
        manager,
        employee,
        forum,
        lhpp,
        agata,
      );
    }
  }

  private async getPositionCodeFinalDecision(
    manager: EntityManager,
    forum: DiscussionForum,
    lhpp: EthicsLhpp,
    employee: Employee,
    isCentral: boolean = false,
  ): Promise<SettingKeyEnum | string> {
    const recommendation = await manager.findOne(ForumRecommendation, {
      where: {
        discussion_forum_id: forum.id,
        lhpp_id: lhpp.id,
        employee_id: employee.id,
      },
    });

    if (!recommendation) {
      throw new NotFoundException('Recommendation not found');
    }

    if (isCentral) {
      return this.getFinalDecisionCentral(recommendation, employee);
    } else {
      return this.getFinalDecisionRegional(recommendation, employee);
    }
  }

  private validateSettingData(
    settingData: Setting,
    label: string = 'Value',
  ): void {
    if (!settingData) {
      throw new NotFoundException(`${label} not found in setting data`);
    }
  }

  private async getFinalDecisionCentral(
    recommendation: ForumRecommendation,
    employee: Employee,
  ): Promise<string> {
    const settings = await this.loadCentralSettings();
    const calcCompanyLoss = this.calculateTotalLoss(recommendation);
    const isSP1toSP3 = [
      SanctionCategory.SP1,
      SanctionCategory.SP2,
      SanctionCategory.SP3,
    ].includes(recommendation.sanction as SanctionCategory);

    const isHigher = settings.allowedHigherGrades.includes(employee.grade_code);
    if (isHigher) {
      if (isSP1toSP3 && calcCompanyLoss > 0) return settings.presidentDirector;
      return isSP1toSP3 ? settings.hcDirector : settings.presidentDirector;
    }

    const isLowerSecond = settings.allowedLowerSecondGrades.includes(
      employee.grade_code,
    );
    if (isLowerSecond) {
      if (
        recommendation.sanction === SanctionCategory.SP1 ||
        recommendation.sanction === SanctionCategory.SP2
      )
        return settings.divisionHeadHI;
      return settings.hcDirector;
    }

    const isLowerFirst = settings.allowedLowerFirstGrades.includes(
      employee.grade_code,
    );
    if (isLowerFirst) {
      if (isSP1toSP3 && calcCompanyLoss > Number(settings.maxCompanyLoss)) {
        return settings.presidentDirector;
      }
      return settings.divisionHeadHI;
    }

    return settings.hcDirector;
  }

  private async loadCentralSettings() {
    const [
      maxCompanyLossSetting,
      hcDirectorPositionCode,
      presidentDirectorPositionCode,
      allowedJobGradeHigher,
      allowedJobGradeLowerFirst,
      allowedJobGradeLowerSecond,
      divisionHeadHiPositionCode,
    ] = await Promise.all([
      this.settingService.findOneByKey(SettingKeyEnum.MAX_TOTAL_COMPANY_LOSS),
      this.settingService.findOneByKey(
        SettingKeyEnum.HC_DIRECTOR_POSITION_CODE,
      ),
      this.settingService.findOneByKey(
        SettingKeyEnum.PRESIDENT_DIRECTOR_POSITION_CODE,
      ),
      this.settingService.findByKey(
        SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_CENTRAL_HIGHER,
      ),
      this.settingService.findByKey(
        SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_CENTRAL_LOWER_FIRST,
      ),
      this.settingService.findByKey(
        SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_CENTRAL_LOWER_SECOND,
      ),
      this.settingService.findOneByKey(
        SettingKeyEnum.DIVISION_HEAD_HI_POSITION_CODE,
      ),
    ]);

    this.validateSettingData(maxCompanyLossSetting, 'Max Company Loss');
    this.validateSettingData(
      hcDirectorPositionCode,
      'HC Director Position Code',
    );
    this.validateSettingData(
      presidentDirectorPositionCode,
      'President Director Position Code',
    );
    this.notFoundValidate(
      allowedJobGradeHigher,
      'Allowed Job Grade Central Higher',
    );
    this.notFoundValidate(
      allowedJobGradeLowerFirst,
      'Allowed Job Grade Central Lower First',
    );
    this.notFoundValidate(
      allowedJobGradeLowerSecond,
      'Allowed Job Grade Central Lower Second',
    );
    this.validateSettingData(
      divisionHeadHiPositionCode,
      'Division Head HI Position Code',
    );

    return {
      maxCompanyLoss: maxCompanyLossSetting.value,
      hcDirector: hcDirectorPositionCode.value,
      presidentDirector: presidentDirectorPositionCode.value,
      divisionHeadHI: divisionHeadHiPositionCode.value,
      allowedHigherGrades: allowedJobGradeHigher.map((jg) => jg.value),
      allowedLowerFirstGrades: allowedJobGradeLowerFirst.map((jg) => jg.value),
      allowedLowerSecondGrades: allowedJobGradeLowerSecond.map(
        (jg) => jg.value,
      ),
    };
  }

  private calculateTotalLoss(recommendation: ForumRecommendation): number {
    return Array.isArray(recommendation.company_losses)
      ? recommendation.company_losses.reduce(
          (sum, item) => sum + item.amount,
          0,
        )
      : 0;
  }

  private async getFinalDecisionRegional(
    recommendation: ForumRecommendation,
    employee: Employee,
  ): Promise<string> {
    const [
      maxCompanyLossSetting,
      hcDirectorPositionCode,
      divisionHeadHiPositionCode,
    ] = await Promise.all([
      this.settingService.findOneByKey(SettingKeyEnum.MAX_TOTAL_COMPANY_LOSS),
      this.settingService.findOneByKey(
        SettingKeyEnum.HC_DIRECTOR_POSITION_CODE,
      ),
      this.settingService.findOneByKey(
        SettingKeyEnum.DIVISION_HEAD_HI_POSITION_CODE,
      ),
    ]);

    this.validateSettingData(maxCompanyLossSetting, 'Max Company Loss');
    this.validateSettingData(
      hcDirectorPositionCode,
      'HC Director Position Code',
    );
    this.validateSettingData(
      divisionHeadHiPositionCode,
      'Division Head HI Position Code',
    );

    switch (recommendation.sanction) {
      case SanctionCategory.SP1:
      case SanctionCategory.SP2:
      case SanctionCategory.SP3: {
        const groupingSequence = Object.values(
          ConsequenceCategory as unknown as string,
        );
        if (groupingSequence.includes(recommendation.consequence)) {
          return divisionHeadHiPositionCode.value;
        }

        const maxCompanyLoss = Number(maxCompanyLossSetting.value);
        const calcCompanyLoss = Array.isArray(recommendation.company_losses)
          ? recommendation.company_losses.reduce(
              (sum, item) => sum + item.amount,
              0,
            )
          : 0;

        if (calcCompanyLoss <= maxCompanyLoss) {
          return `${JobCode.PNW}${employee.branch_code}`;
        } else {
          return hcDirectorPositionCode.value;
        }
      }

      default:
        return divisionHeadHiPositionCode.value;
    }
  }

  private getValuesSettingData(settings: Setting[]): string[] {
    return settings.map((setting) => setting.value);
  }

  private async getHcEmployees(positionCode: string, agata: AgataHeaders) {
    const hcEmployees = await this.hcEmployeeService.getListAllEmployee(
      {
        position_code: [positionCode],
        page: 1,
        limit: 1,
      },
      agata,
    );

    for (const hc of hcEmployees.items ?? []) {
      await this.employeeService.findByNik(hc.short_nik, agata);
    }
  }

  async save(sanction: Sanction): Promise<Sanction> {
    return this.sanctionRepository.save(sanction);
  }

  private async uploadFileIfExists(file: Express.Multer.File) {
    if (file) {
      return this.minioService.uploadFile(file);
    }
    return null;
  }

  private async createOffboardingClaims(sanction: Sanction): Promise<void> {
    const sanctionData = await this.findOne(sanction.id);
    const employee = sanctionData.employee;
    const recommendation = sanctionData[
      'recommendation'
    ] as ForumRecommendation;

    for (const companyLoss of recommendation.company_losses) {
      await this.offboardingClaimsServices.create({
        short_nik: employee.short_nik,
        payment_name: companyLoss.notes,
        payment_total: String(companyLoss.amount),
      });
    }
  }

  async getJobGradeCodesRegional(): Promise<string[]> {
    const jobGradeRegionalHigher = await this.settingService.findByKey(
      SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_REGIONAL_HIGHER,
    );
    const jobGradeRegionalLower = await this.settingService.findByKey(
      SettingKeyEnum.ALLOWED_JOB_GRADE_SANCTION_REGIONAL_LOWER,
    );

    return [
      ...this.getValuesSettingData(jobGradeRegionalHigher),
      ...this.getValuesSettingData(jobGradeRegionalLower),
    ];
  }
}
