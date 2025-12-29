import { Module } from '@nestjs/common';
import { ServicesModule } from 'src/shared/services/services.module';
import { FileController } from './file.controller';

@Module({
  imports: [ServicesModule],
  controllers: [FileController],
  providers: [],
  exports: [],
})
export class FileModule {}
