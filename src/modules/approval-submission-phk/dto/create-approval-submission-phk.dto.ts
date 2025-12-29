import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateApprovalSubmissionPhkDto {
  @ApiProperty()
  @IsUUID('4')
  submissionPhkId: string;

  @ApiProperty()
  @IsString()
  shortNik: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  positionCode?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  comment?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  sequenceNumber?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isApproved?: boolean;
}
