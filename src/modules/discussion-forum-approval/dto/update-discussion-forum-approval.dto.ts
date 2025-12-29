import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { StatusApproval } from 'src/shared/utils/enum';

export class UpdateDiscussionForumApprovalDto {
  @ApiProperty({
    description: 'Status of the approval',
    enum: StatusApproval,
    example: StatusApproval.APPROVED,
  })
  @IsNotEmpty()
  @IsEnum(StatusApproval)
  status: StatusApproval;

  @ApiProperty({
    description: 'Comment for status change (required)',
    example: 'Disetujui setelah review dokumen lengkap',
  })
  @IsNotEmpty()
  @IsString()
  comment: string;
}
