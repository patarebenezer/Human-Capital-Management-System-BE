import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { DearisReturnAssetsStatus } from 'src/shared/utils/enum';

export class CreateOffboardingTaskReturnAssetsDto {
  @ApiProperty({
    description: 'UUID of the related PHK submission',
    example: '9fa2b1f8-dc53-48f2-b66e-9f75bd6c0b2b',
  })
  submission_phk_id: string;

  @ApiProperty({ maxLength: 9 })
  @IsString()
  @IsNotEmpty()
  short_nik: string;

  @ApiProperty({ maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  assetName: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @IsString()
  assetType?: string;

  @ApiPropertyOptional({ type: String, format: 'date' })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  status?: DearisReturnAssetsStatus;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}
