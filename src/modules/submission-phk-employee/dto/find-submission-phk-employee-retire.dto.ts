import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class FindSubmissionPhkEmployeeRetireDto {
  @ApiProperty({ example: 'P76737' })
  @IsString()
  short_nik: string;
}
