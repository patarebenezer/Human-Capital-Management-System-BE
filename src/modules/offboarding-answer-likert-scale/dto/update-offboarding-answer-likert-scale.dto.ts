import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { CreateOffboardingAnswerLikertScaleDto } from './create-offboarding-answer-likert-scale.dto';

export class UpdateOffboardingAnswerLikertScaleDto extends CreateOffboardingAnswerLikertScaleDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  offboarding_question_id: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  offboarding_question_likert_scale_id: string;
}
