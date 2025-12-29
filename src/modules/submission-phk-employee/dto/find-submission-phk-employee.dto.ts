import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class FindSubmissionPhkEmployeeDto {
  @ApiProperty({ example: 'P82992' })
  @IsString()
  short_nik: string;
}
