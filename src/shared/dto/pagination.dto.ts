// params.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, Min } from 'class-validator';

export class PaginationParamsDto {
  @ApiProperty({
    required: true,
    default: 1,
  })
  @Type(() => Number)
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiProperty({
    required: true,
    default: 10,
  })
  @Type(() => Number)
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  limit: number = 10;
}

export class OptionalPaginationParamsDto {
  @ApiProperty({
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  page?: number;

  @ApiProperty({
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  limit?: number;

  @ApiProperty({
    required: false,
  })
  @Type(() => String)
  @IsOptional()
  search?: string;
}
