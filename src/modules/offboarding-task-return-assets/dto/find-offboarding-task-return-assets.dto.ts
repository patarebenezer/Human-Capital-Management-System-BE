import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateOffboardingTaskReturnAssetsDto } from './create-offboarding-task-return-assets.dto';

export class FindAllOffboardingTaskReturnAssetsDto {
  @IsOptional()
  @IsString()
  short_nik?: string;
}

export class FindOneOffboardingTaskReturnAssetsDto extends PartialType(
  CreateOffboardingTaskReturnAssetsDto,
) {}
