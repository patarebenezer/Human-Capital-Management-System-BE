import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';

import { Repository } from 'typeorm';
import { CreateRoleDto } from '../../dto/create-role.dto';
import { Role } from '../../entities/role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const existingRole = await this.roleRepository.findOne({
      where: { id: createRoleDto.id },
      withDeleted: true,
    });

    if (existingRole && !existingRole.deleted_at) {
      throw new BadRequestException(
        `Role with ID ${createRoleDto.id} already exists`,
      );
    }

    if (existingRole && existingRole.deleted_at) {
      return this.roleRepository.save({
        ...existingRole,
        name: createRoleDto.name,
        deleted_at: null,
      });
    }

    return this.roleRepository.save(createRoleDto);
  }

  async findAll(page: number, limit: number) {
    const filter: any = {};

    return await paginate(
      this.roleRepository,
      { page, limit },
      {
        where: filter,
      },
    );
  }

  async findOne(roleId: string): Promise<Role> {
    const data = await this.roleRepository.findOneBy({ id: roleId });

    if (!data) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    return data;
  }

  async update(roleId: string, updateRoleDto: any): Promise<any> {
    const existingRole = await this.roleRepository.findOneBy({ id: roleId });

    if (!existingRole) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    await this.roleRepository.update(roleId, updateRoleDto);

    return { ...existingRole, ...updateRoleDto };
  }

  async remove(roleId: string): Promise<void> {
    const existingRole = await this.roleRepository.findOneBy({ id: roleId });

    if (!existingRole) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    await this.roleRepository.softDelete(roleId);
  }
}
