import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class SendSuratPhkDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  letterNumber: string;
}
