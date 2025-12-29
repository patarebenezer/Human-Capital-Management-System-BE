import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';

export class FindAllOffboardingAnswerDto {
  @ApiPropertyOptional()
  @IsUUID()
  offboarding_question_id: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  answer?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}

export class FindOneOffboardingAnswerDto extends FindAllOffboardingAnswerDto {}
