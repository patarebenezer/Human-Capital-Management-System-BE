import { Module } from '@nestjs/common';
import { HcEmployeeModule } from '../hc-employee/hc-employee.module';
import { RoleModule } from '../role/role.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [RoleModule, HcEmployeeModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
