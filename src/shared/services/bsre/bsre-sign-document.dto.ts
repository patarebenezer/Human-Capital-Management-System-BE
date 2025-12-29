import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { BsreHalamanEnum, BsreTampilanEnum } from 'src/shared/utils/enum';

export class BsreSignDocumentDto {
  @ApiProperty()
  @IsString()
  nik: string;

  @ApiProperty()
  @IsString()
  passphrase: string;

  @ApiProperty({
    enum: BsreTampilanEnum,
    description: 'Tampilan tanda tangan',
  })
  @IsEnum(BsreTampilanEnum)
  tampilan: BsreTampilanEnum;

  @ApiProperty()
  @IsBoolean()
  @Type(() => Boolean)
  image: boolean;

  @ApiProperty()
  file: Express.Multer.File;

  @ApiProperty()
  imageTTD?: Express.Multer.File;

  @ApiPropertyOptional({
    enum: BsreHalamanEnum,
    description: 'Halaman yang akan ditandatangani',
  })
  @IsOptional()
  @IsEnum(BsreHalamanEnum)
  halaman?: BsreHalamanEnum;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  xAxis?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  yAxis?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  width?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  height?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tag_koordinat?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  location?: string;
}
