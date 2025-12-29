import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { CreateOffboardingQuestionDto } from './create-offboarding-question.dto';

export class UpdateOffboardingQuestionDto extends CreateOffboardingQuestionDto {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @IsUUID()
  @IsOptional()
  offboarding_question_group_id: string;
}
