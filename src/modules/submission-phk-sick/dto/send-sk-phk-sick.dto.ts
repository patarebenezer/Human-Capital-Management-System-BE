import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class SendSkPhkSickDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  health_problem: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  compensation_determination: string;
}
