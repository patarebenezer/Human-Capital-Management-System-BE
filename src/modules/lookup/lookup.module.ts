import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lookup } from './entities/lookup.entity';
import { LookupController } from './lookup.controller';
import { LookupRepository } from './lookup.repository';
import { LookupService, ValidateLookup } from './lookup.service';

@Module({
  imports: [TypeOrmModule.forFeature([Lookup])],
  controllers: [LookupController],
  providers: [LookupService, ValidateLookup, LookupRepository],
})
export class LookupModule {}
