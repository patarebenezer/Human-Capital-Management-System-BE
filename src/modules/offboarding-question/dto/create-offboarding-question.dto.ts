import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';
export class CreateOffboardingQuestionDto {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @IsUUID()
  offboarding_question_group_id: string;

  @ApiProperty()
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
