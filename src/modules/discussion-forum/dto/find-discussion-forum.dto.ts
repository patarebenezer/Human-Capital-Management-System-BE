import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationParamsDto } from 'src/shared/dto/pagination.dto';
import {
  DiscussionForumOrderOptions,
  DiscussionForumStatus,
  SortOrder,
} from 'src/shared/utils/enum';

export class FindAllDiscussionForumDto extends PaginationParamsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  schedule_at?: Date;

  @ApiPropertyOptional({
    description: 'Discussion Forum Status',
    enum: DiscussionForumStatus,
  })
  @IsOptional()
  @IsEnum(DiscussionForumStatus)
  status?: DiscussionForumStatus;

  @ApiPropertyOptional({
    enum: DiscussionForumOrderOptions,
    example: DiscussionForumOrderOptions.CREATED_AT,
    default: DiscussionForumOrderOptions.CREATED_AT,
  })
  @IsOptional()
  @IsEnum(DiscussionForumOrderOptions)
  order?: DiscussionForumOrderOptions = DiscussionForumOrderOptions.CREATED_AT;

  @ApiPropertyOptional({
    enum: SortOrder,
    example: SortOrder.DESC,
    default: SortOrder.DESC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sort?: SortOrder = SortOrder.DESC;
}
