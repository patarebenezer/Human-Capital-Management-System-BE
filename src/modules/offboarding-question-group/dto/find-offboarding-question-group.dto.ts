import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class FindAllOffboardingQuestionGroupDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  provisions?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsBoolean()
  @IsOptional()
  status?: boolean = false;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(7)
  sort?: string;
}

export class FindOneOffboardingQuestionGroupDto extends FindAllOffboardingQuestionGroupDto {}
