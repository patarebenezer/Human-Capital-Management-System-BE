import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreateSanctionDto {
  @ApiProperty({ description: 'employee ID in UUID format' })
  @IsNotEmpty()
  @IsUUID()
  employee_id: string;

  @ApiProperty({ description: 'ethics LHPP ID in UUID format' })
  @IsNotEmpty()
  @IsUUID()
  ethics_lhpp_id: string;

  @ApiProperty({ description: 'discussion forum ID in UUID format' })
  @IsNotEmpty()
  @IsUUID()
  discussion_forum_id: string;
}
