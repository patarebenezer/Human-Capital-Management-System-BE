import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationParamsDto } from 'src/shared/dto/pagination.dto';
import {
  SanctionOrderOptions,
  SanctionStatus,
  SortOrder,
} from 'src/shared/utils/enum';

export class FindSanctionDto extends PaginationParamsDto {
  @ApiPropertyOptional({
    description: 'Search by short NIK or employee name',
  })
  search?: string;

  @ApiPropertyOptional({
    description: 'Search by forum name',
  })
  forum_name?: string;

  @ApiPropertyOptional({
    description: 'Search by sanction',
  })
  sanction?: string;

  @ApiPropertyOptional({
    description: 'Filter by forum date',
    example: '2023-10-01T00:00:00Z',
    type: Date,
  })
  forum_date?: Date;

  @ApiPropertyOptional({
    description: 'Filter by sanction status',
    enum: SanctionStatus,
    example: SanctionStatus.WAITING_APPROVAL,
  })
  status?: SanctionStatus;

  @ApiPropertyOptional({
    enum: SanctionOrderOptions,
    example: SanctionOrderOptions.FORUM_DATE,
    default: SanctionOrderOptions.FORUM_DATE,
  })
  @IsOptional()
  @IsEnum(SanctionOrderOptions)
  order?: SanctionOrderOptions = SanctionOrderOptions.FORUM_DATE;

  @ApiPropertyOptional({
    enum: SortOrder,
    example: SortOrder.DESC,
    default: SortOrder.DESC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sort?: SortOrder = SortOrder.DESC;
}
