import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ReleaseSanctionDto {
  @ApiPropertyOptional({
    type: String,
  })
  @IsString()
  @IsOptional()
  letter_number?: string;
}
