import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DraftSettingService } from './draft-settings.service';
import { DraftSetting } from './entities/draft-settings.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DraftSetting])],
  controllers: [],
  providers: [DraftSettingService],
  exports: [DraftSettingService],
})
export class DraftSettingModule {}
