import { ApiProperty } from '@nestjs/swagger';

export class FindCallLetterAbsenDto {
  @ApiProperty({ example: 'example-uuid-question-001' })
  short_nik: string;
}
