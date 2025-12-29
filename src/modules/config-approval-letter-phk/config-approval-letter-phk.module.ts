import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigApprovalLetterPhkService } from './config-approval-letter-phk.service';
import { ConfigApprovalLetterPhk } from './entities/config-approval-letter-phk.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ConfigApprovalLetterPhk])],
  controllers: [],
  providers: [ConfigApprovalLetterPhkService],
  exports: [ConfigApprovalLetterPhkService],
})
export class ConfigApprovalLetterPhkModule {}
