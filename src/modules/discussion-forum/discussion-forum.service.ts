import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate, Pagination } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { ICurrentUser } from 'src/shared/interface/current-user.interface';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';
import { jenisKantor } from 'src/shared/utils/constant';
import {
  ApproverPosition,
  DiscussionForumEmployeeStatus,
  DiscussionForumOrderOptions,
  DiscussionForumStatus,
  ForumLevel,
  JobCode,
  SettingKeyEnum,
  SortOrder,
  UserRole,
} from 'src/shared/utils/enum';
import {
  DataSource,
  EntityManager,
  In,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { DiscussionForumApproval } from '../discussion-forum-approval/entities/discussion-forum-approval.entity';
import { CreateEmployeeDto } from '../employee/dto/create-employee.dto';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { EthicsLhpp } from '../ethics-lhpp/entities/ethics-lhpp.entity';
import { EthicsLhppService } from '../ethics-lhpp/ethics-lhpp.service';
import { HcEmployeeDetailDto } from '../hc-employee/dto/detail-hc-employee';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { Setting } from '../settings/entities/setting.entity';
import { SettingService } from '../settings/setting.service';
import { ChangeForumLevelDto } from './dto/change-forum-level.dto';
import { CreateDiscussionForumDto } from './dto/create-discussion-forum.dto';
import { CreateForumMemberDto } from './dto/create-forum-member.dto';
import { FindAllDiscussionForumDto } from './dto/find-discussion-forum.dto';
import { UpdateDiscussionForumDto } from './dto/update-discussion-forum.dto';
import { DiscussionForum } from './entities/discussion-forum.entity';
import { ForumEmployeeStatus } from './entities/forum-employee-status.entity';
import { ForumMembers } from './entities/forum-members.entity';

@Injectable()
export class DiscussionForumService {
  constructor(
    @InjectRepository(DiscussionForum)
    private readonly discussionForumRepository: Repository<DiscussionForum>,
    @InjectRepository(ForumMembers)
    private readonly forumMemberRepository: Repository<ForumMembers>,
    @InjectRepository(ForumEmployeeStatus)
    private readonly forumEmployeeStatusRepo: Repository<ForumEmployeeStatus>,
    @Inject(forwardRef(() => EmployeeService))
    private readonly employeeService: EmployeeService,
    @Inject(forwardRef(() => EthicsLhppService))
    private readonly ethicsLhppService: EthicsLhppService,
    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
    private readonly dataSource: DataSource,
    @Inject(forwardRef(() => HcEmployeeService))
    private readonly hcEmployeeService: HcEmployeeService,
    private readonly settingService: SettingService,
  ) {}

  private applySorting(
    queryBuilder: SelectQueryBuilder<DiscussionForum>,
    order: DiscussionForumOrderOptions = DiscussionForumOrderOptions.CREATED_AT,
    sort: SortOrder = SortOrder.DESC,
  ): void {
    const orderFieldMap: Record<DiscussionForumOrderOptions, string> = {
      [DiscussionForumOrderOptions.FORUM_DATE]: 'discussion_forum.schedule_at',
      [DiscussionForumOrderOptions.FORUM_NAME]: 'discussion_forum.name',
      [DiscussionForumOrderOptions.LEVEL]: 'discussion_forum.level',
      [DiscussionForumOrderOptions.COUNT_LHPP]: 'count_lhpp',
      [DiscussionForumOrderOptions.CREATED_AT]: 'discussion_forum.created_at',
    };

    queryBuilder.orderBy(orderFieldMap[order], sort);
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<DiscussionForum>,
    query: FindAllDiscussionForumDto,
  ): void {
    if (query.name) {
      queryBuilder.andWhere('discussion_forum.name ILIKE :name', {
        name: `%${query.name}%`,
      });
    }

    if (query.schedule_at) {
      queryBuilder.andWhere('discussion_forum.schedule_at = :schedule_at', {
        schedule_at: query.schedule_at,
      });
    }

    if (query.status) {
      queryBuilder.andWhere('discussion_forum.status = :status', {
        status: query.status,
      });
    }
  }

  async create(
    file: Express.Multer.File,
    createDiscussionForumDto: CreateDiscussionForumDto,
    agata?: AgataHeaders,
  ): Promise<DiscussionForum> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    const { members, ethics_lhpp_ids, ...forumData } = createDiscussionForumDto;

    await this.validateLhppEmployees(ethics_lhpp_ids, queryRunner.manager);

    const tempForum = this.discussionForumRepository.create(forumData);

    try {
      const [forumMembers, { lhpps, employeeStatuses }] = await Promise.all([
        this.assignMembers(
          queryRunner.manager,
          members,
          ethics_lhpp_ids,
          false,
          agata,
        ),
        this.assignEmployeeStatus(queryRunner.manager, ethics_lhpp_ids),
      ]);

      const [savedMembers, savedEmployeeStatus] = await Promise.all([
        queryRunner.manager.save(ForumMembers, forumMembers),
        queryRunner.manager.save(ForumEmployeeStatus, employeeStatuses),
      ]);

      const forumApprovals: DiscussionForumApproval[] =
        await this.createApprovals(
          queryRunner.manager,
          savedMembers,
          ethics_lhpp_ids,
        );

      const savedApprovals = await queryRunner.manager.save(
        DiscussionForumApproval,
        forumApprovals,
      );

      if (file) {
        const fileUrl = await this.minioService.uploadFile(file);
        tempForum.invitation_file = fileUrl;
      }

      const savedForum = await queryRunner.manager.save(DiscussionForum, {
        ...tempForum,
        forum_members: savedMembers,
        lhpps,
        employee_statuses: savedEmployeeStatus,
        approvals: savedApprovals,
      });

      await queryRunner.commitTransaction();
      return this.findOneById(savedForum.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error:', error.message);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async update(
    id: string,
    file: Express.Multer.File,
    updateDiscussionForumDto: UpdateDiscussionForumDto,
    agata?: AgataHeaders,
  ): Promise<DiscussionForum> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    const { members, ethics_lhpp_ids, ...forumData } = updateDiscussionForumDto;

    try {
      const forum = await queryRunner.manager.findOneBy(DiscussionForum, {
        id,
      });
      if (!forum) throw new BadRequestException(`Forum not found`);

      const tempForum = this.discussionForumRepository.create({
        ...forumData,
        id,
      });

      const [forumMembers, { lhpps, employeeStatuses }] = await Promise.all([
        this.assignMembers(
          queryRunner.manager,
          members,
          ethics_lhpp_ids,
          true,
          agata,
        ),
        this.assignEmployeeStatus(queryRunner.manager, ethics_lhpp_ids, forum),
      ]);

      const [savedMembers, savedEmployeeStatus] = await Promise.all([
        queryRunner.manager.save(ForumMembers, forumMembers),
        queryRunner.manager.save(ForumEmployeeStatus, employeeStatuses),
      ]);

      const forumApprovals: DiscussionForumApproval[] =
        await this.createApprovals(
          queryRunner.manager,
          savedMembers,
          ethics_lhpp_ids,
          forum,
        );

      const savedApprovals = await queryRunner.manager.save(
        DiscussionForumApproval,
        forumApprovals,
      );

      if (file) {
        const fileUrl = await this.minioService.uploadFile(file);
        tempForum.invitation_file = fileUrl;
      }

      const savedForum = await queryRunner.manager.save(DiscussionForum, {
        ...tempForum,
        forum_members: savedMembers,
        lhpps,
        employee_statuses: savedEmployeeStatus,
        approvals: savedApprovals,
      });

      await queryRunner.commitTransaction();
      return this.findOneById(savedForum.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Error:', error.message);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(
    query: FindAllDiscussionForumDto,
    currentUser: ICurrentUser,
  ): Promise<Pagination<DiscussionForum>> {
    const jobGradeCodesRegional = await this.getJobGradeCodesRegional();

    const queryBuilder = this.discussionForumRepository
      .createQueryBuilder('discussion_forum')
      .leftJoin('discussion_forum.lhpps', 'lhpp')
      .addSelect('COUNT(lhpp.id)', 'count_lhpp')
      .groupBy('discussion_forum.id');

    if (currentUser.role === UserRole.ADMW) {
      queryBuilder
        .leftJoin('lhpp.employees', 'e')
        .andWhere('e.payroll_area_code = :region', {
          region: currentUser.payroll_area_code,
        })
        .andWhere('e.grade_code IN (:...jobGradeCodesRegional)', {
          jobGradeCodesRegional,
        });
    } else if (currentUser.role !== UserRole.ADMP) {
      queryBuilder
        .innerJoin('discussion_forum.forum_members', 'fm')
        .innerJoin('fm.employee', 'e')
        .andWhere('e.short_nik = :short_nik', {
          short_nik: currentUser.short_nik,
        });
    }

    this.applyFilters(queryBuilder, query);

    if (query.order === DiscussionForumOrderOptions.COUNT_LHPP) {
      queryBuilder.orderBy('count_lhpp', query.sort);
    } else {
      this.applySorting(queryBuilder, query.order, query.sort);
    }

    const pagination = await paginate<DiscussionForum>(queryBuilder, {
      page: query.page,
      limit: query.limit,
    });

    const rawResult = await queryBuilder.getRawAndEntities();

    const items = rawResult.entities.map((forum, index) => {
      const raw = rawResult.raw[index];
      return {
        ...forum,
        count_lhpp: parseInt(raw.count_lhpp, 10),
      };
    });

    return {
      ...pagination,
      items,
    };
  }

  async changeForumLevel(
    id: string,
    changeForumLevelDto: ChangeForumLevelDto,
  ): Promise<DiscussionForum> {
    const forum = await this.discussionForumRepository.findOne({
      where: { id },
      relations: ['forum_members', 'lhpps'],
    });

    if (!forum) {
      throw new NotFoundException(`Forum with ID '${id}' not found`);
    }

    if (forum.level === ForumLevel.REGIONAL)
      throw new BadRequestException('Change forum level is not allowed');

    forum.level = changeForumLevelDto.level;

    return this.discussionForumRepository.save(forum);
  }

  async findOneById(id: string): Promise<DiscussionForum> {
    const forum = await this.discussionForumRepository
      .createQueryBuilder('forum')
      .leftJoinAndSelect('forum.lhpps', 'lhpps')
      .leftJoinAndSelect('lhpps.employees', 'lhpp_employee')

      .leftJoinAndSelect(
        'lhpp_employee.forum_statuses',
        'employee_status',
        'employee_status.discussion_forum = :id',
        { id },
      )

      .leftJoinAndSelect('forum.forum_members', 'forum_members')
      .leftJoinAndSelect('forum_members.employee', 'member_employee')
      .leftJoinAndSelect(
        'lhpp_employee.forum_recommendations',
        'recommendations',
      )

      .where('forum.id = :id', { id })
      .orderBy('forum.created_at', 'DESC')
      .getOne();

    if (!forum) {
      throw new NotFoundException(`Discussion Forum with ID '${id}' not found`);
    }

    return this.mappingDetailForum(forum);
  }

  private mappingDetailForum(forum: DiscussionForum): DiscussionForum {
    for (const lhpp of forum.lhpps ?? []) {
      for (const employee of lhpp.employees ?? []) {
        employee['forum_status'] =
          employee.forum_statuses?.find(
            (status) =>
              status.discussion_forum_id === forum.id &&
              status.lhpp_id === lhpp.id,
          ) ?? null;

        employee['recommendation'] =
          employee.forum_recommendations?.find(
            (recommendation) =>
              recommendation.discussion_forum_id === forum.id &&
              recommendation.lhpp_id === lhpp.id,
          ) ?? null;

        delete employee.forum_statuses;
        delete employee.forum_recommendations;
      }
    }

    delete forum.approvals;
    return forum;
  }

  async findDetailEmployee(id: string, lhppId: string, employeeId: string) {
    const forum = await this.discussionForumRepository
      .createQueryBuilder('df')
      .leftJoinAndSelect('df.lhpps', 'lhpp')
      .leftJoinAndSelect('lhpp.case_category', 'case_category')
      .leftJoinAndSelect('lhpp.employees', 'employee')

      .leftJoinAndSelect(
        'employee.forum_statuses',
        'status',
        'status.discussion_forum = :id AND status.lhpp = :lhppId AND status.employee = :employeeId',
        { id, lhppId, employeeId },
      )
      .leftJoinAndSelect(
        'employee.forum_recommendations',
        'recommendation',
        'recommendation.discussion_forum = :id AND recommendation.lhpp = :lhppId AND recommendation.employee = :employeeId',
        { id, lhppId, employeeId },
      )
      .leftJoinAndSelect(
        'employee.forum_approvals',
        'approval',
        'approval.discussion_forum = :id AND approval.lhpp = :lhppId AND approval.employee = :employeeId',
        { id, lhppId, employeeId },
      )
      .leftJoinAndSelect(
        'employee.forum_minutes',
        'minutes',
        'minutes.discussion_forum = :id AND minutes.lhpp = :lhppId AND minutes.employee = :employeeId',
        { id, lhppId, employeeId },
      )
      .leftJoinAndSelect(
        'df.approval_histories',
        'approval_histories',
        'approval_histories.discussion_forum = :id AND approval_histories.lhpp = :lhppId AND approval_histories.employee = :employeeId',
        { id, lhppId, employeeId },
      )

      .leftJoinAndSelect(
        'approval_histories.employee',
        'approval_histories_employee',
      )
      .leftJoinAndSelect(
        'approval_histories.forum_member',
        'approval_histories_forum_member',
      )
      .leftJoinAndSelect(
        'approval_histories_forum_member.employee',
        'approval_histories_forum_member_employee',
      )
      .leftJoinAndSelect('approval.forum_member', 'approval_forum_member')
      .leftJoinAndSelect(
        'approval_forum_member.employee',
        'approval_forum_member_employee',
      )

      .where('df.id = :id', { id })
      .andWhere('lhpp.id = :lhppId', { lhppId })
      .andWhere('employee.id = :employeeId', { employeeId })
      .orderBy('approval.sequence', SortOrder.ASC)

      .getOne();

    if (!forum) throw new NotFoundException('Discussion Forum not found');
    if (!forum.lhpps && forum.lhpps.length < 1)
      throw new NotFoundException('Lhpp not found');
    if (!forum.lhpps[0].employees && forum.lhpps[0].employees.length < 1)
      throw new NotFoundException('Employee not found');

    const lhpp = forum.lhpps[0];
    const employee = lhpp.employees[0];
    const recommendation =
      employee.forum_recommendations.length > 0
        ? employee.forum_recommendations[0]
        : {};
    const approvals =
      employee.forum_approvals.length > 0 ? employee.forum_approvals : [];
    const minutes =
      employee.forum_minutes.length > 0 ? employee.forum_minutes[0] : {};

    forum['lhpp'] = lhpp;
    forum['lhpp']['approvals'] = approvals;
    forum['lhpp']['employee'] = employee;
    employee['forum_status'] = employee.forum_statuses[0];
    forum['lhpp']['recommendation'] = recommendation;
    forum['lhpp']['forum_minutes'] = minutes;
    forum['approval_histories'] = forum.approval_histories
      .map((history) => {
        const memberEmployeeApprovalHistory = history.forum_member.employee;
        delete history.forum_member;
        return {
          ...history,
          employee: memberEmployeeApprovalHistory,
        };
      })
      .sort(
        (aHistory, bHistory) =>
          new Date(aHistory.action_date).getTime() -
          new Date(bHistory.action_date).getTime(),
      );

    delete forum.lhpps;
    delete forum['lhpp'].employees;
    delete forum['lhpp'].forum_recommendations;
    delete forum['lhpp']['employee'].forum_recommendations;
    delete forum['lhpp']['employee'].forum_statuses;
    delete forum['lhpp']['employee'].forum_approvals;
    delete forum['lhpp']['employee'].forum_minutes;

    return forum;
  }

  async findMembersByLhppIds(
    lhppIds: string[],
    agata: AgataHeaders,
  ): Promise<ForumMembers[]> {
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
    // 1. Validate LHPPs
    await this.validateEthicsLhpps(lhppIds);

    const lhppEmployees = await this.getLhppEmployees(lhppIds);
    const filteredEmployeesByOfficeType = lhppEmployees.filter(
      (employee) =>
        employee.office_type_code === String(jenisKantor.PUSAT) ||
        (employee.office_type_code !== String(jenisKantor.PUSAT) &&
          !jobGradeRegionals.includes(employee.grade_code)),
    );
    const isCentral =
      filteredEmployeesByOfficeType && filteredEmployeesByOfficeType.length > 0;
    const allowedJobGradeCodes = await this.setJobGradeCodesRegional();
    const employees = await this.getCombinedEmployees(
      isCentral,
      isCentral ? filteredEmployeesByOfficeType[0] : lhppEmployees[0],
      allowedJobGradeCodes,
      agata,
    );

    return this.mapEmployeesToForumMembers(employees);
  }

  private async setPositionCodesCentral(): Promise<string[]> {
    const positionCodesCentral = [];

    const [leaderPositionCode, secretaryPositionCode] = await Promise.all([
      this.settingService.findByKey(
        SettingKeyEnum.LEADER_FORUM_MEMBER_CENTRAL_POSITION_CODE,
      ),
      this.settingService.findByKey(
        SettingKeyEnum.SECRETARY_FORUM_MEMBER_CENTRAL_POSITION_CODE,
      ),
    ]);

    if (secretaryPositionCode.length === 0)
      throw new NotFoundException(
        'Secretary Position Code not found in setting data',
      );
    if (leaderPositionCode.length === 0)
      throw new NotFoundException(
        'Leader Position Code not found in setting data',
      );

    positionCodesCentral.push(
      ...leaderPositionCode.map((item) => item.value),
      ...secretaryPositionCode.map((item) => item.value),
    );

    return positionCodesCentral;
  }

  private async validateEthicsLhpps(lhppIds: string[]): Promise<void> {
    const ethicsLhpps = await Promise.all(
      lhppIds.map((id) => this.ethicsLhppService.findOne(id)),
    );
    const notFoundIds = ethicsLhpps
      .map((lhpp, index) => (lhpp ? null : lhppIds[index]))
      .filter((id): id is string => id !== null);
    if (notFoundIds.length > 0) {
      throw new NotFoundException(
        `Ethics LHPP(s) with ID(s) '${notFoundIds.join(',')}' not found`,
      );
    }
  }

  private async getLhppEmployees(lhppIds: string[]): Promise<Employee[]> {
    const employees = await this.employeeService.findEmployeeByLhppIds(lhppIds);
    if (employees.length === 0)
      throw new NotFoundException(`Employee of LHPPs not found`);

    return employees.filter(
      (item, index, self) =>
        index === self.findIndex((t) => t.branch_code === item.branch_code),
    );
  }

  private async getCombinedEmployees(
    isCentral: boolean,
    employee: Employee,
    allowedJobGradeCodes: string[],
    agata: AgataHeaders,
  ): Promise<CreateEmployeeDto[]> {
    const positionCodesCentral = isCentral
      ? await this.setPositionCodesCentral()
      : [];
    const positionCodesRegional = !isCentral
      ? [
          `${JobCode.DPTO}${employee.branch_code}OP`,
          `${JobCode.KADP}${employee.branch_code}01`,
        ]
      : [];

    const hcEmployees = await this.hcEmployeeService.getListAllEmployee(
      {
        ...(isCentral && { position_code: positionCodesCentral }),
        ...(!isCentral && { position_code: positionCodesRegional }),
        job_grade_code: isCentral ? allowedJobGradeCodes : [],
        page: 1,
        limit: 10,
      },
      agata,
    );

    const tempEmployees = await this.employeeService.find({
      ...(isCentral && { position_code: In(positionCodesCentral) }),
      ...(!isCentral && { position_code: In(positionCodesRegional) }),
      ...(!isCentral && { grade_code: In(allowedJobGradeCodes) }),
    });

    const merged: CreateEmployeeDto[] = [...tempEmployees];
    for (const hc of hcEmployees.items ?? []) {
      merged.push(HcEmployeeDetailDto.mapToCreateEmployeeDto(hc));
    }

    return merged;
  }

  private mapEmployeesToForumMembers(
    employees: CreateEmployeeDto[],
  ): ForumMembers[] {
    const jobCodeToPosition: Record<JobCode, ApproverPosition> = {
      [JobCode.KDIV]: ApproverPosition.LEADER,
      [JobCode.KADP]: ApproverPosition.SECRETARY,
      [JobCode.DPTO]: ApproverPosition.LEADER,
      [JobCode.DIRE]: ApproverPosition.MEMBER,
      [JobCode.DIRU]: ApproverPosition.MEMBER,
      [JobCode.PNW]: ApproverPosition.MEMBER,
    };

    return employees
      .filter(
        (item, index, self) =>
          index ===
          self.findIndex((t) => t.job_grade_code === item.job_grade_code),
      )
      .map((employee) =>
        this.forumMemberRepository.create({
          position: jobCodeToPosition[employee.job_grade_code],
          employee,
        }),
      );
  }

  private async setJobGradeCodesRegional(): Promise<string[]> {
    const allowedJobGradeCodes = await this.settingService.findByKey(
      SettingKeyEnum.EMPLOYEE_FORUM_MEMBER_CENTRAL_JOB_GRADE_CODE,
    );

    if (allowedJobGradeCodes.length === 0)
      throw new NotFoundException(
        'Employee Job Grade Code not found in setting data',
      );

    return allowedJobGradeCodes.map((item) => item.value);
  }

  private async assignMembers(
    manager: EntityManager,
    createMembersDto: CreateForumMemberDto[],
    lhpp_ids: string[],
    isUpdate: boolean = false,
    agata?: AgataHeaders,
  ): Promise<ForumMembers[]> {
    const members: ForumMembers[] = [];
    let existingMembers: ForumMembers[] = [];

    if (createMembersDto && createMembersDto.length > 0) {
      const memberShortNiks: string[] = createMembersDto.map(
        (createMemberDto) => createMemberDto.employee.short_nik,
      );
      if (isUpdate) {
        const memberIds: string[] = createMembersDto
          .filter((createMemberDto) => createMemberDto.id !== null)
          .map((createMemberDto) => createMemberDto.id);
        existingMembers = await this.forumMemberRepository.find({
          where: { id: In(memberIds), lhpps: { id: In(lhpp_ids) } },
          relations: ['employee'],
        });
      }

      await Promise.all(
        memberShortNiks.map((shortNik) =>
          this.employeeService.findByNik(shortNik, agata),
        ),
      );

      const tempForumMembers = await Promise.all(
        memberShortNiks.map((shortNik) =>
          this.employeeService.findOneBy({ short_nik: shortNik }),
        ),
      );

      const filteredTempForumMembers = tempForumMembers.filter(
        (val) => val !== null,
      );

      this.assertAllIdsFound(
        memberShortNiks,
        filteredTempForumMembers,
        'short_nik',
        'Employees with Short Nik (s)',
      );

      for (const forumMember of tempForumMembers) {
        const position = createMembersDto.filter(
          (createMemberDto) =>
            forumMember.short_nik === createMemberDto.employee.short_nik,
        )[0].position;
        let createdMember: ForumMembers;
        if (isUpdate) {
          const id = existingMembers.filter(
            (existingMember) =>
              forumMember.short_nik === existingMember.employee.short_nik,
          )[0].id;
          createdMember = manager.create(ForumMembers, {
            id,
            position,
            employee: forumMember,
          });
        } else {
          createdMember = manager.create(ForumMembers, {
            position,
            employee: forumMember,
          });
        }
        members.push(createdMember);
      }

      return members;
    }
    return [];
  }

  private async assignEmployeeStatus(
    manager: EntityManager,
    ethicsLhppIds: string[],
    forum?: DiscussionForum,
  ): Promise<{ lhpps: EthicsLhpp[]; employeeStatuses: ForumEmployeeStatus[] }> {
    const employeeStatuses: ForumEmployeeStatus[] = [];
    if (ethicsLhppIds && ethicsLhppIds.length > 0) {
      const lhpps = await manager.find(EthicsLhpp, {
        where: {
          id: In(ethicsLhppIds),
        },
        relations: ['employees'],
      });

      this.assertAllIdsFound(ethicsLhppIds, lhpps, 'id', 'Entites with IDs');

      for (const lhpp of lhpps) {
        for (const employee of lhpp.employees) {
          let createdEmployeeStatus: ForumEmployeeStatus;

          const basePayload = {
            lhpp,
            employee,
          };

          if (forum) {
            createdEmployeeStatus = await this.createExistingEmployeeStatus(
              forum,
              basePayload,
              manager,
            );
          } else {
            createdEmployeeStatus = manager.create(
              ForumEmployeeStatus,
              basePayload,
            );
          }

          employeeStatuses.push(createdEmployeeStatus);
        }
      }

      return { lhpps, employeeStatuses };
    }
    return { lhpps: [], employeeStatuses: [] };
  }

  private async createApprovals(
    manager: EntityManager,
    forumMembers: ForumMembers[],
    ethicsLhppIds: string[],
    forum?: DiscussionForum,
  ): Promise<DiscussionForumApproval[]> {
    if (ethicsLhppIds && ethicsLhppIds.length > 0) {
      const lhpps = await manager.find(EthicsLhpp, {
        where: {
          id: In(ethicsLhppIds),
        },
        relations: ['employees'],
      });

      return this.createExistingApprovals(lhpps, forumMembers, manager, forum);
    }
    return [];
  }

  private assertAllIdsFound<T extends { id: string }>(
    ids: string[],
    entities: T[],
    filterField: string,
    label: string = 'Entites with IDs',
  ): void {
    if (entities.length !== ids.length) {
      const foundIds = entities.map((entity) => entity[filterField]);
      const missingIds = ids.filter((id) => !foundIds.includes(id));
      throw new NotFoundException(
        `${label} '${missingIds.join(', ')}' not found`,
      );
    }
  }

  private async createExistingEmployeeStatus(
    forum: DiscussionForum,
    basePayload: { lhpp: EthicsLhpp; employee: Employee },
    manager: EntityManager,
  ): Promise<ForumEmployeeStatus> {
    const { lhpp, employee } = basePayload;
    const existingEmployeeStatus = await manager.findOneBy(
      ForumEmployeeStatus,
      {
        employee: { short_nik: employee.short_nik },
        lhpp: { id: lhpp.id },
        discussion_forum: { id: forum.id },
      },
    );

    return manager.create(ForumEmployeeStatus, {
      ...basePayload,
      ...(existingEmployeeStatus ? { id: existingEmployeeStatus.id } : {}),
    });
  }

  private async createExistingApprovals(
    lhpps: EthicsLhpp[],
    forumMembers: ForumMembers[],
    manager: EntityManager,
    forum?: DiscussionForum,
  ): Promise<DiscussionForumApproval[]> {
    const createdApprovals: DiscussionForumApproval[] = [];
    for (const lhpp of lhpps) {
      for (const employee of lhpp.employees) {
        for (const [idx, member] of forumMembers.entries()) {
          let createApproval: DiscussionForumApproval;
          if (forum) {
            const basePayload = {
              lhpp,
              employee,
            };
            createApproval = await this.findAndCreateApprovals(
              forum,
              basePayload,
              manager,
            );
          } else {
            createApproval = manager.create(DiscussionForumApproval, {
              sequence: idx,
              employee,
              lhpp,
              forum_member: member,
            });
          }
          createdApprovals.push(createApproval);
        }
      }
    }
    return createdApprovals;
  }

  private async findAndCreateApprovals(
    forum: DiscussionForum,
    basePayload: { lhpp: EthicsLhpp; employee: Employee },
    manager: EntityManager,
  ): Promise<DiscussionForumApproval> {
    const { lhpp, employee } = basePayload;
    const existingForumApproval = await manager.findOneBy(
      DiscussionForumApproval,
      {
        employee: { short_nik: employee.short_nik },
        lhpp: { id: lhpp.id },
        discussion_forum: { id: forum.id },
      },
    );

    return manager.create(DiscussionForumApproval, {
      ...basePayload,
      ...(existingForumApproval ? { id: existingForumApproval.id } : {}),
    });
  }

  async updateForumStatus(
    forum: DiscussionForum,
    currentEmployeeStatus: DiscussionForumEmployeeStatus,
    status: DiscussionForumStatus,
  ): Promise<DiscussionForum> {
    const forumEmployeeStatuses = await this.forumEmployeeStatusRepo.find({
      where: {
        discussion_forum: { id: forum.id },
      },
      relations: ['discussion_forum'],
    });

    const allHistoryNotSent = forumEmployeeStatuses.every(
      (employeeStatus) => employeeStatus.status === currentEmployeeStatus,
    );
    const employeeStatusFiltered = forumEmployeeStatuses.filter(
      (employeeStatus) => employeeStatus.status === currentEmployeeStatus,
    );

    if (allHistoryNotSent || employeeStatusFiltered.length > 0)
      forum.status = status;
    else return null;

    return this.discussionForumRepository.save(forum);
  }

  async updateForumEmployeeStatus(
    forumId: string,
    lhppId: string,
    employeeId: string,
    status: DiscussionForumEmployeeStatus,
  ): Promise<ForumEmployeeStatus> {
    const forumEmployeeStatus = await this.forumEmployeeStatusRepo.findOne({
      where: {
        discussion_forum: { id: forumId },
        lhpp: { id: lhppId },
        employee: { id: employeeId },
      },
    });

    if (!forumEmployeeStatus) {
      throw new NotFoundException(
        `Forum Employee Status not found for Forum ID: ${forumId}, LHPP ID: ${lhppId}, Employee ID: ${employeeId}`,
      );
    }

    forumEmployeeStatus.status = status;

    return this.forumEmployeeStatusRepo.save(forumEmployeeStatus);
  }

  private getValuesSettingData(settings: Setting[]): string[] {
    return settings.map((setting) => setting.value);
  }

  private async validateLhppEmployees(
    lhppIds: string[],
    manager: EntityManager,
  ): Promise<void> {
    const employees: Employee[] = [];
    const lhpps = await manager.find(EthicsLhpp, {
      where: { id: In(lhppIds) },
      relations: ['employees'],
    });

    for (const lhpp of lhpps) {
      employees.push(...lhpp.employees);
    }

    const seen = new Set<string>();
    const duplicates = new Set<string>();

    for (const emp of employees) {
      if (seen.has(emp.id)) {
        duplicates.add(emp.id);
      } else {
        seen.add(emp.id);
      }
    }

    if (duplicates.size > 0) {
      throw new BadRequestException(
        `This employee is already part of another LHPP in this forum`,
      );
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
