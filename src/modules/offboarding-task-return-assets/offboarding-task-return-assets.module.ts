import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReturnAssetsModule } from '../return-assets/return-assets.module';
import { OffboardingTaskReturnAssets } from './entities/offboarding-task-return-assets.entity';
import { OffboardingTaskReturnAssetsController } from './offboarding-task-return-assets.controller';
import { OffboardingTaskReturnAssetsService } from './offboarding-task-return-assets.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([OffboardingTaskReturnAssets]),
    ReturnAssetsModule,
  ],
  controllers: [OffboardingTaskReturnAssetsController],
  providers: [OffboardingTaskReturnAssetsService],
  exports: [OffboardingTaskReturnAssetsService],
})
export class OffboardingTaskReturnAssetsModule {}
