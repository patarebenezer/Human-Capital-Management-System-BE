import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreatedByDto {
  @ApiProperty({ example: 'P12345678' })
  @IsString()
  shortNik: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  name: string;
}

export class CreateHistorySubmissionPhkDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  submissionPhkId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  createdBy?: CreatedByDto;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comment?: string;
}
