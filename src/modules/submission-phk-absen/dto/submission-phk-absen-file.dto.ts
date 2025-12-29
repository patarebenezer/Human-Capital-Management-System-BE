import { ApiProperty } from '@nestjs/swagger';

export class SubmissionPhkAbsenFileDto {
  @ApiProperty({
    description: 'file',
    type: 'string',
    format: 'binary',
    required: true,
  })
  file?: Express.Multer.File;
}
