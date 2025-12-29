import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { AnswerLikertScale } from 'src/shared/utils/enum';
export class CreateOffboardingAnswerLikertScaleDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  offboarding_question_id: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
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
