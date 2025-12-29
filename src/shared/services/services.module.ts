import { MailerModule } from '@nestjs-modules/mailer';
import { HttpModule } from '@nestjs/axios';
import { CacheModule } from '@nestjs/cache-manager';
import { Global, Module } from '@nestjs/common';
import { redisConfig } from 'src/config/redis.config';
import { mailerConfig } from '../../config/mailer.config';
import { BsreServiceToken } from './bsre/bsre.interface';
import { BsreServiceImpl } from './bsre/bsre.service';
import { CacheService } from './cache/cache.service';
import { AssetService } from './common/asset/asset.service';
import { EmployeeService } from './common/employee/employee.service';
import { CryptoService } from './crypto/crypto.service';
import { CsvService } from './document/csv/csv.service';
import { ExcelService } from './document/excel/excel.service';
import { EmailServiceToken } from './email/email.interface';
import { EmailServiceImpl } from './email/email.service';
import { MinioServiceToken } from './minio/minio.interface';
import { MinioServiceImpl } from './minio/minio.service';

@Global()
@Module({
  imports: [
    HttpModule,
    CacheModule.register(redisConfig),
    MailerModule.forRootAsync({
      useFactory: () => {
        return mailerConfig;
      },
    }),
  ],
  providers: [
    CacheService,
    AssetService,
    EmployeeService,
    CsvService,
    CryptoService,
    ExcelService,
    {
      provide: MinioServiceToken,
      useClass: MinioServiceImpl,
    },
    {
      provide: EmailServiceToken,
      useClass: EmailServiceImpl,
    },
    {
      provide: BsreServiceToken,
      useClass: BsreServiceImpl,
    },
  ],
  exports: [
    CacheService,
    AssetService,
    EmployeeService,
    CsvService,
    CryptoService,
    ExcelService,
    MinioServiceToken,
    EmailServiceToken,
    BsreServiceToken,
  ],
})
export class ServicesModule {}
