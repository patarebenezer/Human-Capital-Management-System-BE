import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateApprovalDto {
  @ApiProperty({
    description: 'Approval status',
    example: true,
  })
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isApproved: boolean;

  @ApiPropertyOptional({
    description: 'Comment for approval',
  })
  @IsString()
  @IsOptional()
  comment?: string;

  @ApiPropertyOptional({
    description: 'passphrase for approval',
  })
  @IsString()
  @IsOptional()
  passphrase?: string;
}
