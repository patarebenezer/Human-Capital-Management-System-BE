import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { StatusApproval } from 'src/shared/utils/enum';

export class ChangeStatusEthicsLhppDto {
  @ApiProperty({
    description: 'Notes/Comment for the status change',
  })
  @IsString()
  notes: string;

  @ApiProperty({
    description: 'New status for the LHPP',
    enum: StatusApproval,
  })
  @IsEnum(StatusApproval)
  status: StatusApproval;
}
