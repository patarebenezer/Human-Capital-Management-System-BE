import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { ICurrentUser } from 'src/shared/interface/current-user.interface';
import { OFFICE_LOCATION } from 'src/shared/utils/constant';
import {
  EmployeeType,
  EthicsLhppOrderOptions,
  SettingKeyEnum,
  SortOrder,
  UserRole,
} from 'src/shared/utils/enum';
import {
  Brackets,
  In,
  Repository,
  SelectQueryBuilder,
  WhereExpressionBuilder,
} from 'typeorm';
import { CaseCategories } from '../case-categories/entities/case-categories.entity';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { Setting } from '../settings/entities/setting.entity';
import { SettingService } from '../settings/setting.service';
import { ChangeStatusEthicsLhppDto } from './dto/change-status-ethics-lhpp.dto';
import { CreateEthicsEmployeeDto } from './dto/create-ethics-employee.dto';
import { CreateEthicsLhppDto } from './dto/create-ethics-lhpp.dto';
import { FindAllEtchicsLhppDto } from './dto/find-ethics-lhpp.dto';
import { EthicsLhpp } from './entities/ethics-lhpp.entity';

@Injectable()
export class EthicsLhppService {
  constructor(
    @InjectRepository(EthicsLhpp)
    private readonly ethicsLhppRepository: Repository<EthicsLhpp>,
    @InjectRepository(CaseCategories)
    private readonly caseCategoryRepository: Repository<CaseCategories>,
    @Inject(forwardRef(() => EmployeeService))
    private readonly employeeService: EmployeeService,
    private readonly settingService: SettingService,
  ) {}

  // 🔹 Sorting
  private applySorting(
    queryBuilder: SelectQueryBuilder<EthicsLhpp>,
    order: EthicsLhppOrderOptions = EthicsLhppOrderOptions.CREATED_DATE,
    sort: SortOrder = SortOrder.DESC,
  ) {
    const orderFieldMap: Record<EthicsLhppOrderOptions, string> = {
      [EthicsLhppOrderOptions.CREATED_DATE]: 'ethicsLhpp.created_date',
      [EthicsLhppOrderOptions.EMPLOYEE_NAME]: 'employee.name',
      [EthicsLhppOrderOptions.LHPP_NUMBER]: 'ethicsLhpp.lhpp_number',
      [EthicsLhppOrderOptions.SHORT_NIK]: 'employee.short_nik',
    };

    queryBuilder.orderBy(orderFieldMap[order], sort);
  }

  private applyRegionFilter(
    qb: SelectQueryBuilder<EthicsLhpp>,
    user: ICurrentUser,
    emp: any,
  ) {
    // ADMIN WILAYAH
    if (user.role === UserRole.ADMW) {
      const subQuery = this.ethicsLhppRepository
        .createQueryBuilder('el')
        .leftJoin('el.employees', 'e')
        .select('el.id')
        .groupBy('el.id')
        .having('COUNT(DISTINCT e.office_type_code) > 1');

      qb.andWhere(
        new Brackets((b) => {
          b.where('employee.payroll_area_code = :region', {
            region: emp.payroll_area_code,
          }).orWhere(`ethicsLhpp.id IN (${subQuery.getQuery()})`);
        }),
      ).setParameters(subQuery.getParameters());
    }

    // ADMIN PUSAT
    if (user.role === UserRole.ADMP) {
      const subQuery = this.ethicsLhppRepository
        .createQueryBuilder('el')
        .leftJoin('el.employees', 'e')
        .select('el.id')
        .groupBy('el.id')
        .having('COUNT(DISTINCT e.office_type_code) = 1');

      qb.andWhere(
        new Brackets((b) => {
          b.where('employee.payroll_area_code = :region', {
            region: OFFICE_LOCATION.KANTOR_PUSAT,
          }).orWhere(`ethicsLhpp.id IN (${subQuery.getQuery()})`);
        }),
      ).setParameters(subQuery.getParameters());
    }
  }

  // 🔹 Filters
  private applyFilters(
    queryBuilder: SelectQueryBuilder<EthicsLhpp>,
    query: FindAllEtchicsLhppDto,
  ) {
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

    if (query.lhpp_number) {
      queryBuilder.andWhere('ethicsLhpp.lhpp_number ILIKE :lhpp_number', {
        lhpp_number: `%${query.lhpp_number}%`,
      });
    }

    if (query.short_nik) {
      queryBuilder.andWhere('employee.short_nik ILIKE :short_nik', {
        short_nik: `%${query.short_nik}%`,
      });
    }

    if (query.employee_name) {
      queryBuilder.andWhere('employee.name ILIKE :employee_name', {
        employee_name: `%${query.employee_name}%`,
      });
    }

    if (query.examining_work_unit) {
      queryBuilder.andWhere(
        'ethicsLhpp.examining_work_unit ILIKE :examining_work_unit',
        {
          examining_work_unit: `%${query.examining_work_unit.trim()}%`,
        },
      );
    }

    if (query.status) {
      queryBuilder.andWhere('ethicsLhpp.status = :status', {
        status: query.status,
      });
    }

    if (query.iais_case_code) {
      queryBuilder.andWhere('caseCategory.iais_case_code = :iais_case_code', {
        iais_case_code: query.iais_case_code,
      });
    }

    if (query.on_forum_review === 'false') {
      queryBuilder.andWhere('ethicsLhpp.discussion_forum_id IS NULL');
    }
  }

  async create(
    createEthicsLhppDto: CreateEthicsLhppDto,
    agata: AgataHeaders,
  ): Promise<EthicsLhpp> {
    const { iais_case_code, ...rest } = createEthicsLhppDto;
    let employees: Employee[];

    const caseCategory = await this.caseCategoryRepository.findOne({
      where: { iais_case_code },
    });

    if (!caseCategory) {
      throw new NotFoundException('Case category not found');
    }

    if (createEthicsLhppDto.employees.length > 0) {
      const niks: string[] = createEthicsLhppDto.employees
        .filter((employee) => employee.type_employee === EmployeeType.EMPLOYEE)
        .map((value: CreateEthicsEmployeeDto) => {
          this.validateEmployee(value);
          return value.short_nik;
        });
      employees = await this.employeeService.findByNiks(niks, agata);

      const foundNiks = employees.map((e) => e.short_nik);
      const notFoundNiks = niks.filter(
        (shortNik) => !foundNiks.includes(shortNik),
      );

      if (notFoundNiks.length > 0) {
        throw new NotFoundException(
          `Employee(s) with Short NIK '${notFoundNiks.join(', ')}' not found`,
        );
      }
    }

    const ethicsLhpp = this.ethicsLhppRepository.create({
      ...rest,
      case_category_id: caseCategory.id,
      employees,
      discussion_forum: null,
      discussion_forum_id: null,
      forum_employee_statuses: null,
      forum_recommendations: null,
      forum_approvals: null,
      forum_members: null,
      forum_minutes: null,
      sanctions: null,
      forum_approval_histories: null,
    });

    return await this.ethicsLhppRepository.save(ethicsLhpp);
  }

  async findAll(
    query: FindAllEtchicsLhppDto,
    agata: AgataHeaders,
    currentUser: ICurrentUser,
  ) {
    const userLogin = await this.employeeService.findByNik(agata.userId, agata);

    const queryBuilder = this.ethicsLhppRepository
      .createQueryBuilder('ethicsLhpp')
      .leftJoinAndSelect('ethicsLhpp.employees', 'employee')
      .leftJoinAndSelect('ethicsLhpp.case_category', 'caseCategory')
      .distinct(true);

    // Apply Region Filter
    this.applyRegionFilter(queryBuilder, currentUser, userLogin);

    // Filters + Sorting
    this.applyFilters(queryBuilder, query);
    this.applySorting(queryBuilder, query.order, query.sort);

    // Count Query
    const countQuery = this.ethicsLhppRepository
      .createQueryBuilder('ethicsLhpp')
      .leftJoin('ethicsLhpp.employees', 'employee')
      .leftJoin('ethicsLhpp.case_category', 'caseCategory');

    this.applyRegionFilter(queryBuilder, currentUser, userLogin);
    this.applyFilters(countQuery, query);

    const total = await countQuery
      .select('COUNT(DISTINCT ethicsLhpp.id)', 'count')
      .getRawOne();

    const { items, meta } = await paginate(queryBuilder, {
      page: query.page,
      limit: query.limit,
    });

    meta.totalItems = +total.count;
    meta.totalPages = Math.ceil(meta.totalItems / meta.itemsPerPage);

    return { items, meta };
  }

  async findByIds(ids: string[]): Promise<EthicsLhpp[]> {
    return await this.ethicsLhppRepository.find({
      where: { id: In(ids) },
      relations: ['employees'],
    });
  }

  async findOne(id: string): Promise<EthicsLhpp> {
    if (!isUUID(id)) {
      throw new BadRequestException('ID must be a valid UUID format');
    }
    const ethicsLhpp = await this.ethicsLhppRepository.findOne({
      where: { id },
      relations: ['employees', 'case_category'],
    });
    return ethicsLhpp;
  }

  async changeStatusApprovalLhpp(
    id: string,
    agata: AgataHeaders,
    dto: ChangeStatusEthicsLhppDto,
    currentUser: ICurrentUser,
  ): Promise<EthicsLhpp[]> {
    const mainLhpp = await this.findOne(id);
    if (!mainLhpp) {
      throw new NotFoundException(`Ethics LHPP with ID '${id}' not found`);
    }

    const relatedLhpp = await this.ethicsLhppRepository.find({
      where: { lhpp_number: mainLhpp.lhpp_number },
    });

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

    const lhppEmployeesFiltered = mainLhpp.employees.filter(
      (employee) => !jobGradeRegionals.includes(employee.grade_code),
    );

    if (
      ![UserRole.ADMP, UserRole.ADMW].includes(currentUser.role) &&
      lhppEmployeesFiltered.length > 0
    ) {
      throw new ForbiddenException('You are not authorized to approve LHPP');
    }

    for (const lhpp of relatedLhpp) {
      lhpp.updated_by = agata.userId;
      lhpp.status = dto.status;
      lhpp.notes = dto.notes;
      await this.ethicsLhppRepository.save(lhpp);
    }

    return relatedLhpp;
  }

  async getCountByCaseCategory(): Promise<any[]> {
    const queryBuilder = await this.ethicsLhppRepository
      .createQueryBuilder('ethicsLhpp')
      .leftJoin('ethicsLhpp.case_category', 'case_category')
      .select('case_category.id', 'case_category_id')
      .addSelect('case_category.name', 'case_category_name')
      .addSelect('COUNT(ethicsLhpp.id)', 'count')
      .groupBy('case_category.id')
      .addGroupBy('case_category.name')
      .orderBy('count', SortOrder.DESC)
      .getRawMany();

    return queryBuilder;
  }

  async getLhppByForumId(forumId: string): Promise<EthicsLhpp[]> {
    return this.ethicsLhppRepository
      .createQueryBuilder('lhpp')
      .leftJoinAndSelect('lhpp.forum_approvals', 'approvals')
      .where('lhpp.discussion_forum_id = :forumId', { forumId })
      .getMany();
  }

  private async loginUser(
    shortNik: string,
    agata: AgataHeaders,
  ): Promise<Employee> {
    const employee = await this.employeeService.findByNik(shortNik, agata);

    if (!employee) {
      throw new ForbiddenException('You are not authorized to approve LHPP');
    }

    return employee;
  }

  private getValuesSettingData(settings: Setting[]): string[] {
    return settings.map((setting) => setting.value);
  }

  private validateEmployee(employee: CreateEthicsEmployeeDto): void {
    if (
      employee.type_employee === EmployeeType.EMPLOYEE &&
      (!('short_nik' in employee) ||
        employee.short_nik == null ||
        employee.short_nik === '')
    ) {
      throw new BadRequestException('Short Nik cannot be empty');
    }
  }
}
