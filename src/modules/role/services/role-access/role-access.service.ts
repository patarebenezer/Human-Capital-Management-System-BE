import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { accessParamType, responseMessage } from 'src/shared/utils/constant';
import { ErrorException } from 'src/shared/utils/custom.exceptions';
import { EntityManager, Repository } from 'typeorm';
import { CreateMenuDto } from '../../dto/create-menu.dto';
import { QueryParamsDto } from '../../dto/query-params.dto';
import { UpdateBulkRoleAccessDto } from '../../dto/update-bulk-role-access.dto';
import { UpdateMenuDto } from '../../dto/update-menu.dto';
import { Menu } from '../../entities/menu.entity';
import { RoleAccess } from '../../entities/role-access.entity';
import { Role } from '../../entities/role.entity';

@Injectable()
export class RoleAccessService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(RoleAccess)
    private readonly roleAccessRepository: Repository<RoleAccess>,
    private readonly entityManager: EntityManager,
  ) {}

  async create(createMenuDto: CreateMenuDto, agata: AgataHeaders) {
    await this.checkExistingData(createMenuDto.level_access);

    await this.menuRepository.insert({
      ...createMenuDto,
      created_by: agata.userId,
      updated_by: agata.userId,
      created_client_id: agata.clientId,
      updated_client_id: agata.clientId,
    });

    return createMenuDto;
  }

  async createBulk(dto: UpdateBulkRoleAccessDto) {
    const { roleId, data } = dto;

    if (!data || data.length === 0) {
      throw new BadRequestException('Data cannot be empty');
    }

    const menuIds = data.map((item) => {
      if (!isUUID(item.menu_id)) {
        throw new BadRequestException(
          `Menu ID ${item.menu_id} is not a valid UUID`,
        );
      }
      return item.menu_id;
    });

    const role = await this.roleRepository.findOneBy({ id: roleId });
    if (!role) {
      throw new NotFoundException(`Role ID ${roleId} not found`);
    }

    const menus = await this.menuRepository.find({
      where: menuIds.map((id) => ({ id })),
    });

    const foundMenuIds = menus.map((menu) => menu.id);
    const missingMenuIds = menuIds.filter((id) => !foundMenuIds.includes(id));
    if (missingMenuIds.length > 0) {
      throw new NotFoundException(
        `The following Menu IDs were not found: ${missingMenuIds.join(', ')}`,
      );
    }

    const existingAccesses = await this.roleAccessRepository.find({
      where: menuIds.map((menu_id) => ({
        menu: { id: menu_id },
        role: { id: roleId },
      })),
      relations: ['menu', 'role'],
    });

    for (const item of data) {
      const target = existingAccesses.find(
        (roleAccess) => roleAccess.menu.id === item.menu_id,
      );
      if (target) {
        target.is_access_menu = item.is_access_menu;
      }
    }

    const toCreate = data.filter((item) => {
      return !existingAccesses.find((ea) => ea.menu.id === item.menu_id);
    });

    const newAccesses = toCreate.map((item) => {
      const menu = menus.find((m) => m.id === item.menu_id);
      return this.roleAccessRepository.create({
        menu,
        role,
        is_access_menu: item.is_access_menu,
      });
    });

    const all = [...existingAccesses, ...newAccesses];
    return await this.roleAccessRepository.save(all);
  }

  async findAll(queryParamsDto: QueryParamsDto) {
    switch (queryParamsDto.type) {
      case accessParamType.getMenu:
        return await this.getMenu(queryParamsDto.role_id);
      case accessParamType.getAccess:
        return await this.getAccess(
          queryParamsDto.role_id,
          queryParamsDto.category,
        );
      case accessParamType.managementAccess:
        return await this.managementAccess(queryParamsDto);
    }
  }

  async findOne(id: string) {
    const data = await this.menuRepository.findOneBy({ id });

    if (!id) {
      throw new NotFoundException('Role Access ID is required');
    }
    if (!data) {
      throw new NotFoundException(`Role Access with ID ${id} not found`);
    }

    return data;
  }

  async findByDetail(page: number, limit: number, query: { role_id: string }) {
    const whereFilter: Record<string, any> = {
      deleted_at: null,
    };
    if (query.role_id) whereFilter.role_id = query.role_id;

    let data: any;
    if (page && limit) {
      data = await paginate(
        this.roleAccessRepository,
        { page, limit },
        { where: whereFilter, order: { created_at: 'asc' } },
      );
    } else {
      data = await this.roleAccessRepository.find({
        where: whereFilter,
        order: { created_at: 'asc' },
      });
    }

    return data;
  }

  async update(id: string, updateMenuDto: UpdateMenuDto, agata: AgataHeaders) {
    await this.findOne(id);

    return await this.menuRepository.update(id, {
      ...updateMenuDto,
      updated_by: agata.userId,
      updated_client_id: agata.clientId,
    });
  }

  async remove(id: string, agata: AgataHeaders) {
    await this.findOne(id);

    await this.menuRepository.update(id, {
      status_active: false,
      updated_by: agata.userId,
      updated_client_id: agata.clientId,
    });
  }

  async checkExistingData(levelAccess: string) {
    const checkDuplicate = await this.menuRepository.findOneBy({
      level_access: levelAccess,
    });

    if (checkDuplicate) {
      throw new ErrorException(responseMessage.DUPLICATE);
    }

    return false;
  }

  async getMenu(roleId: string) {
    const rawQuery = `SELECT 
                        menu.sort, 
                        menu.category, 
                        menu.level_access, 
                        role_access.is_access_menu FROM menu
                      INNER JOIN role_access on menu.id=role_access.menu_id
                      WHERE role_access.role_id=$1 and menu.status_active=$2
                      ORDER BY menu.sort ASC`;
    return await this.entityManager.query(rawQuery, [roleId, true]);
  }

  async getAccess(roleId: string, category: string) {
    const rawQuery = `SELECT 
                        menu.sort, 
                        menu.category, 
                        menu.level_access, 
                        role_access.is_access_menu FROM menu
                      INNER JOIN role_access on menu.id=role_access.menu_id
                      WHERE role_access.role_id=$1 and menu.status_active=$2 and menu.category=$3
                      ORDER BY menu.sort ASC`;
    return await this.entityManager.query(rawQuery, [roleId, true, category]);
  }

  async managementAccess(queryParamsDto: QueryParamsDto) {
    const queryBuilder = this.menuRepository.createQueryBuilder('menu');

    if (queryParamsDto.search_name) {
      queryBuilder.andWhere('menu.name ILIKE :search_name', {
        search_name: `%${queryParamsDto.search_name}%`,
      });
    }

    if (queryParamsDto.status != null) {
      queryBuilder.andWhere('menu.status_active = :status_active', {
        status_active: queryParamsDto.status,
      });
    }

    queryBuilder.orderBy('menu.sort', 'ASC');

    if (queryParamsDto.page) {
      const page = queryParamsDto.page;
      const limit = queryParamsDto.limit;

      return await paginate(queryBuilder, { page, limit });
    } else {
      return await queryBuilder.getMany();
    }
  }
}
