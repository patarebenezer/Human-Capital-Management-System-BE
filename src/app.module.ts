import { CacheModule } from '@nestjs/cache-manager';
import { MiddlewareConsumer, Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { MulterModule } from '@nestjs/platform-express';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { LoggerModule, PinoLogger } from 'nestjs-pino';
import { DataSource } from 'typeorm';
import { addTransactionalDataSource } from 'typeorm-transactional';
import { postgreSQLConfig } from './config/database.config';
import { eventEmitterConfig } from './config/event-emitter.config';
import { pinoConfig } from './config/logger.config';
import { rateLimiterConfig } from './config/rate-limiter.config';
import { redisConfig } from './config/redis.config';
import { GlobalModule } from './modules/global.module';
import { HttpExceptionFilter } from './shared/filter/http-exception.filter';
import { BasicAuthGuard } from './shared/guards/basic-auth.guard';
import { ResponseInterceptor } from './shared/interceptors/response.interceptor';
import { LoggerMiddleware } from './shared/middleware/logger.middleware';
import { RequestMiddleware } from './shared/middleware/request.middleware';
import { PinoTypeOrmLogger } from './shared/middleware/typeorm-logger.middleware';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: (logger: PinoLogger): TypeOrmModuleOptions => {
        return {
          ...postgreSQLConfig,
          logger: new PinoTypeOrmLogger(logger),
        };
      },
      async dataSourceFactory(options) {
        if (!options) {
          throw new Error('Invalid options passed');
        }

        return addTransactionalDataSource(new DataSource(options));
      },
      inject: [PinoLogger],
    }),
    CacheModule.register(redisConfig),
    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
    LoggerModule.forRoot(pinoConfig),
    ThrottlerModule.forRoot(rateLimiterConfig),
    GlobalModule,
    EventEmitterModule.forRoot(eventEmitterConfig),
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: BasicAuthGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestMiddleware).forRoutes('*');
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
