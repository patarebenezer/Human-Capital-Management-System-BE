import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { ThrottlerModuleOptions } from '@nestjs/throttler';
import * as dotenv from 'dotenv';

dotenv.config();

export const rateLimiterConfig: ThrottlerModuleOptions = {
  throttlers: [
    {
      ttl: +process.env.RATE_LIMITER_TTL,
      limit: +process.env.RATE_LIMITER_LIMIT,
    },
  ],
  storage: new ThrottlerStorageRedisService({
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD,
  }),
};
