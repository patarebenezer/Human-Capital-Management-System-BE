import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class ReturnAssetsDetailSerialNumberDto {
  @ApiProperty({ example: 'HRBC8C3' })
  @IsString()
  serial_number: string;
}
