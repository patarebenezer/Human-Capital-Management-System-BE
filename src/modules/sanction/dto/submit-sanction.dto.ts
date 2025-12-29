import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SubmitSanctionDto {
  @ApiPropertyOptional({
    type: String,
  })
  @IsString()
  @IsOptional()
  comment?: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  sanction?: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  consequence?: string;
}
