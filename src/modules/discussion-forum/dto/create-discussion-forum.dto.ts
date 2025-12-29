import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { DiscussionForumStatus, ForumLevel } from 'src/shared/utils/enum';
import { CreateForumMemberDto } from './create-forum-member.dto';

export class CreateDiscussionForumDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  schedule_at: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  schedule_time: string;

  @ApiProperty({
    description: 'Discussion Forum Level',
    enum: ForumLevel,
  })
  @IsNotEmpty()
  @IsEnum(ForumLevel)
  level: ForumLevel;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  address: string;

  @ApiProperty({
    description: 'Discussion Forum Status',
    enum: DiscussionForumStatus,
  })
  @IsNotEmpty()
  @IsEnum(DiscussionForumStatus)
  status: DiscussionForumStatus;

  @ApiPropertyOptional({
    description: 'Array of Forum Members',
    type: [CreateForumMemberDto],
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    try {
      return typeof value === 'string' ? JSON.parse(`[${value}]`) : [];
    } catch {
      return [];
    }
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateForumMemberDto)
  members?: CreateForumMemberDto[];

  @ApiProperty({
    description: 'Array of ethics LHPP IDs to be discussed in forum',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',').map((v) => v.trim()) : value,
  )
  ethics_lhpp_ids: string[];
}
