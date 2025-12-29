import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateOffboardingSubmissionInterviewDto {
  @ApiProperty({ example: 'example-uuid-123' })
  @IsUUID()
  @IsOptional()
  id?: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  submission_phk_id: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  offboarding_question_group_id: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  offboarding_question_id: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  offboarding_answer_id: string;

  @ApiPropertyOptional()
  @IsString()
  interview_type?: string;

  @ApiPropertyOptional()
  @IsString()
  answer_of_question?: string;

  @ApiPropertyOptional()
  @IsString()
  answer_of_additional_question?: string;
}
