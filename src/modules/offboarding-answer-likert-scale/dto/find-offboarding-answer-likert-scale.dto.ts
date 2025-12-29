import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { AnswerLikertScale } from 'src/shared/utils/enum';

export class FindAllOffboardingAnswerLikertScaleDto {
  @ApiPropertyOptional()
  @IsUUID()
  offboarding_question_id: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  offboarding_question_likert_scale_id: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsEnum(AnswerLikertScale)
  @IsOptional()
  value?: AnswerLikertScale;
}

export class FindOneOffboardingAnswerLikertScaleDto extends FindAllOffboardingAnswerLikertScaleDto {}
