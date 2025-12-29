import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class HcEmployeeDetailDto {
  @ApiProperty()
  @IsString()
  short_nik: string;
}
