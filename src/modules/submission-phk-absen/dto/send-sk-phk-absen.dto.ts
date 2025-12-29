import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class SendSkPhkAbsenDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  employeeObligation: string;
}
