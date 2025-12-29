import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { SanctionStatus } from 'src/shared/utils/enum';

export class ChangeStatusSanctionDto {
  @ApiProperty({
    description: 'Status of the sanction',
    enum: SanctionStatus,
    example: SanctionStatus.APPROVED_SANCTION,
  })
  @IsNotEmpty()
  @IsEnum(SanctionStatus)
  status: SanctionStatus;

  @ApiProperty({
    description: 'Comment for changing the sanction status',
    example: 'Sanction approved after review.',
  })
  @IsString()
  @IsNotEmpty()
  comment: string;
}
