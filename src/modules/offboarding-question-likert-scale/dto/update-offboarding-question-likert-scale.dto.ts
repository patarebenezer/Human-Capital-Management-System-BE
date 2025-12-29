import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { CreateOffboardingQuestionLikertScaleDto } from './create-offboarding-question-likert-scale.dto';

export class UpdateOffboardingQuestionLikertScaleDto extends CreateOffboardingQuestionLikertScaleDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  @IsOptional()
  offboarding_question_id: string;
}
