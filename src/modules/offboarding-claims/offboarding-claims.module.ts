import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffboardingClaims } from './entities/offboarding-claims.entity';
import { OffboardingClaimsService } from './offboarding-claims.service';

@Module({
  imports: [TypeOrmModule.forFeature([OffboardingClaims])],
  providers: [OffboardingClaimsService],
  exports: [OffboardingClaimsService],
})
export class OffboardingClaimsModule {}
