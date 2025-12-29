import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobRoleController } from './controllers/job-role/job-role.controller';
import { RoleAccessController } from './controllers/role-access/role-access.controller';
import { RoleController } from './controllers/role/role.controller';
import { JobRole } from './entities/job-role.entity';
import { Menu } from './entities/menu.entity';
import { RoleAccess } from './entities/role-access.entity';
import { Role } from './entities/role.entity';
import { JobRoleService } from './services/job-role/job-role.service';
import { RoleAccessService } from './services/role-access/role-access.service';
import { RoleService } from './services/role/role.service';

@Module({
  imports: [TypeOrmModule.forFeature([Role, JobRole, Menu, RoleAccess])],
  controllers: [RoleController, JobRoleController, RoleAccessController],
  providers: [RoleService, JobRoleService, RoleAccessService],
  exports: [JobRoleService],
})
export class RoleModule {}
