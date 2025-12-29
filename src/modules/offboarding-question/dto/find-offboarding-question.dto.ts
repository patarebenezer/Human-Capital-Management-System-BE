import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';

export class FindAllOffboardingQuestionDto {
  @ApiPropertyOptional({ type: 'string', format: 'uuid' })
  @IsOptional()
  @IsUUID()
  offboarding_question_group_id: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  question?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_additional_question?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  additional_question_text?: string;
}

export class FindOneOffboardingQuestionDto extends FindAllOffboardingQuestionDto {}
