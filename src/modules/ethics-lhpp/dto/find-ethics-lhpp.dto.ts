import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationParamsDto } from 'src/shared/dto/pagination.dto';
import {
  EthicsLhppOrderOptions,
  SortOrder,
  StatusApproval,
} from 'src/shared/utils/enum';

export class FindAllEtchicsLhppDto extends PaginationParamsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lhpp_number?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  employee_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  short_nik?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  examining_work_unit?: string;

  @ApiPropertyOptional({
    description: 'Status LHPP',
    enum: StatusApproval,
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  iais_case_code?: string;

  @ApiPropertyOptional({
    enum: EthicsLhppOrderOptions,
    example: EthicsLhppOrderOptions.CREATED_DATE,
    default: EthicsLhppOrderOptions.CREATED_DATE,
  })
  @IsOptional()
  @IsEnum(EthicsLhppOrderOptions)
  order?: EthicsLhppOrderOptions = EthicsLhppOrderOptions.CREATED_DATE;

  @ApiPropertyOptional({
    enum: SortOrder,
    example: SortOrder.DESC,
    default: SortOrder.DESC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sort?: SortOrder = SortOrder.DESC;

  @ApiPropertyOptional({
    type: String,
    default: 'true',
  })
  on_forum_review?: string = 'true';
}
