import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { CreateOffboardingAnswerDto } from './create-offboarding-answer.dto';

export class UpdateOffboardingAnswerDto extends CreateOffboardingAnswerDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  offboarding_question_id: string;
}
