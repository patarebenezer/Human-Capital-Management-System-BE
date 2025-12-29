import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsString,
  Length,
} from 'class-validator';

export class CreateMenuDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  sort: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Length(1, 150)
  category: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Length(1, 150)
  level_access: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Length(1, 255)
  description: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  status_active: boolean;
}
