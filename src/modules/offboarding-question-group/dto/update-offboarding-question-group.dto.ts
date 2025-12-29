import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { CreateOffboardingQuestionGroupDto } from './create-offboarding-question-group.dto';

export class UpdateOffboardingQuestionGroupDto extends CreateOffboardingQuestionGroupDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  provisions: string;
}
