import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';

export class FindAllOffboardingQuestionLikertScaleDto {
  @ApiPropertyOptional()
  @IsUUID()
  offboarding_question_id: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  question?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}

export class FindOneOffboardingQuestionLikertScaleDto extends FindAllOffboardingQuestionLikertScaleDto {}
