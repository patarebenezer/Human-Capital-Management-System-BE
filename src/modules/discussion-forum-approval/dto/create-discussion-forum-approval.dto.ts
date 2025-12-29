import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsUUID,
  ValidateNested,
} from 'class-validator';

class ApprovalDto {
  @ApiProperty({
    description:
      'Sequence of the approval (1=Sekretaris, 2=Anggota1, 3=Anggota2, 4=Ketua)',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  sequence: number;

  @ApiProperty({
    description: 'IDs of forum members for this approval sequence',
    example: [
      'e04b012a-0992-49f5-8cc8-2ce6604bad93',
      '80473c07-3e72-486e-a364-b5741c601524',
      '87abf68f-4833-40cb-9c28-245aa28325fe',
      'b25f24ab-d95d-4c45-980b-c4cf636993e3',
    ],
  })
  @IsArray()
  @IsUUID('all', { each: true })
  @IsNotEmpty({ each: true })
  forum_member_ids: string[];
}

export class CreateDiscussionForumApprovalDto {
  @ApiProperty({
    description: 'ID of the discussion forum',
    example: '547af139-91bf-4c33-b7cd-efdc401a30cb',
  })
  @IsNotEmpty()
  @IsUUID()
  discussion_forum_id: string;

  @ApiProperty({
    description: 'Array of approval sequences',
    type: [ApprovalDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ApprovalDto)
  @IsNotEmpty()
  approvals: ApprovalDto[];
}
