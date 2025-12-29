import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

enum typeParams {
  menu = 'get-menu',
  access = 'get-access',
  management_access = 'management-access',
}

export class QueryParamsDto {
  @ApiProperty({ enum: typeParams })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiPropertyOptional()
  @IsOptional()
  status: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @ValidateIf((req) => req.type == 'get-menu' || req.type == 'get-access')
  @IsNotEmpty()
  role_id: string;

  @ApiProperty({ required: false })
  @IsString()
  @ValidateIf((req) => req.type == 'get-access')
  @IsNotEmpty()
  category: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search_name: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  page: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  limit: string;
}
