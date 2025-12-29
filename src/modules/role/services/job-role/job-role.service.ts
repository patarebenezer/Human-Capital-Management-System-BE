import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { EntityManager, Repository } from 'typeorm';
import { CreateJobRoleDto } from '../../dto/create-job-role.dto';
import { UpdateJobRoleDto } from '../../dto/update-job-role.dto';
import { JobRole } from '../../entities/job-role.entity';
import { Role } from '../../entities/role.entity';

@Injectable()
export class JobRoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(JobRole)
    private readonly jobRoleRepository: Repository<JobRole>,
    private readonly entityManager: EntityManager,
  ) {}

  async getRoleById(roleId: string): Promise<Role> {
    const role = await this.roleRepository.findOneBy({ id: roleId });

    if (!role) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    return role;
  }

  async create(createJobRoleDto: CreateJobRoleDto): Promise<any> {
    await this.getRoleById(createJobRoleDto.role_id);

    const existingJobRole = await this.jobRoleRepository.findOneBy({
      sso_role_code: createJobRoleDto.sso_role_code ?? null,
      organization_code: createJobRoleDto.organization_code ?? null,
      role_id: createJobRoleDto.role_id ?? null,
    });

    if (
      existingJobRole &&
      !existingJobRole?.organization_code &&
      !createJobRoleDto?.organization_code
    ) {
      throw new NotFoundException(
        `Job Role with SSO Code '${createJobRoleDto.sso_role_code}' with role ID '${createJobRoleDto.role_id}' already exists`,
      );
    }

    if (existingJobRole && !!existingJobRole.organization_code) {
      throw new NotFoundException(
        `Job Role with SSO Code '${createJobRoleDto.sso_role_code}' with role ID '${createJobRoleDto.role_id}' and organization code '${createJobRoleDto.organization_code}' already exists`,
      );
    }

    await this.jobRoleRepository.insert({ ...createJobRoleDto });

    return createJobRoleDto;
  }

  async findAll(
    page: number,
    limit: number,
    search?: string,
  ): Promise<{ items: any[]; meta: any }> {
    const queryBuilder = this.jobRoleRepository.createQueryBuilder('e');

    if (search) {
      queryBuilder.where('UPPER(e.name) LIKE UPPER(:search)', {
        search: `%${search}%`,
      });
    }

    const result = await paginate(queryBuilder, {
      page,
      limit,
      metaTransformer: (meta) => ({
        totalItems: meta.totalItems,
        itemCount: meta.itemCount,
        itemsPerPage: meta.itemsPerPage,
        totalPages: meta.totalPages,
        currentPage: meta.currentPage,
      }),
    });

    return {
      items: result.items,
      meta: result.meta,
    };
  }

  async findOne(jobRoleId: string): Promise<JobRole> {
    const data = await this.jobRoleRepository.findOneBy({ id: jobRoleId });

    if (!data) {
      throw new NotFoundException(`Job Role with ID ${jobRoleId} not found`);
    }

    return data;
  }

  async update(
    jobRoleId: string,
    updateJobRoleDto: UpdateJobRoleDto,
  ): Promise<any> {
    await this.getRoleById(updateJobRoleDto.role_id);

    const existingJobRole = await this.jobRoleRepository.findOneBy({
      id: jobRoleId,
    });

    if (!existingJobRole) {
      throw new NotFoundException(`Job Role with ID ${jobRoleId} not found`);
    }

    await this.jobRoleRepository.update(jobRoleId, updateJobRoleDto);

    return { ...existingJobRole, ...updateJobRoleDto };
  }

  async remove(jobRoleId: string): Promise<void> {
    const existingJobRole = await this.jobRoleRepository.findOneBy({
      id: jobRoleId,
    });

    if (!existingJobRole) {
      throw new NotFoundException(`Job Role with ID ${jobRoleId} not found`);
    }

    await this.jobRoleRepository.softDelete(jobRoleId);
  }

  // ssoCode and OrganizationCode
  async findJobRoleBySsoCodeAndOrgCode(ssoCode: string, orgCode: string) {
    const rawQuery = `
    SELECT * FROM (
      SELECT name, sso_code, organization_code, role_id 
      FROM job_role
      WHERE sso_code = $1 AND organization_code = $2
      UNION ALL 
      SELECT name, sso_code, organization_code, role_id 
      FROM job_role
      WHERE sso_code = $1 AND organization_code IS NULL
    ) AS role
    GROUP BY role.name, role.sso_code, role.organization_code, role.role_id
    ORDER BY organization_code IS NOT NULL DESC
    LIMIT 1;
  `;

    return await this.entityManager.query(rawQuery, [ssoCode, orgCode]);
  }
}
