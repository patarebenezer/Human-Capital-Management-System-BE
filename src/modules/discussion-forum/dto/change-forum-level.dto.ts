import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsString,
  IsUUID,
} from 'class-validator';
import { DiscussionForumStatus, ForumLevel } from 'src/shared/utils/enum';

export class ChangeForumLevelDto {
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
  @IsDate()
  @Type(() => Date)
  schedule_time: Date;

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

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  invitation_file: string;

  @ApiProperty({
    description: 'Discussion Forum Status',
    enum: DiscussionForumStatus,
  })
  @IsNotEmpty()
  @IsEnum(DiscussionForumStatus)
  status: DiscussionForumStatus;

  @ApiProperty({
    description: 'Array of employee short nik(s) to add as forum members',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  employee_short_niks: string[];

  @ApiProperty({
    description: 'Array of ethics LHPP IDs to be discussed in forum',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsUUID('all', { each: true })
  ethics_lhpp_ids: string[];
}
