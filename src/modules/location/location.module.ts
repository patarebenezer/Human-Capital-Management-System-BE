import { Module } from '@nestjs/common';
import { LocationController } from './location.controller';
import { LocationMockService } from './location.mock-service';
import { LocationService } from './location.service';

@Module({
  providers: [
    {
      provide: LocationService,
      useClass:
        process.env.NODE_ENV === 'test' ? LocationMockService : LocationService,
    },
  ],
  exports: [LocationService],
  controllers: [LocationController],
})
export class LocationModule {}
