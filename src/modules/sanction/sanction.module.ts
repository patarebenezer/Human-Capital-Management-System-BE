import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscussionForumModule } from '../discussion-forum/discussion-forum.module';
import { EmployeeModule } from '../employee/employee.module';
import { EthicsLhppModule } from '../ethics-lhpp/ethics-lhpp.module';
import { HcEmployeeModule } from '../hc-employee/hc-employee.module';
import { OffboardingClaimsModule } from '../offboarding-claims/offboarding-claims.module';
import { SettingModule } from '../settings/setting.module';
import { Sanction } from './entities/sanction.entity';
import { SanctionController } from './sanction.controller';
import { SanctionService } from './sanction.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sanction]),
    forwardRef(() => EmployeeModule),
    EthicsLhppModule,
    forwardRef(() => DiscussionForumModule),
    SettingModule,
    OffboardingClaimsModule,
    forwardRef(() => HcEmployeeModule),
  ],
  controllers: [SanctionController],
  providers: [SanctionService],
  exports: [SanctionService],
})
export class SanctionModule {}
