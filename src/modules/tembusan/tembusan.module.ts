import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Distribution } from './entities/tembusan.entity';
import { TembusanService } from './tembusan.service';

@Module({
  imports: [TypeOrmModule.forFeature([Distribution])],
  controllers: [],
  providers: [TembusanService],
  exports: [TembusanService],
})
export class TembusanModule {}
