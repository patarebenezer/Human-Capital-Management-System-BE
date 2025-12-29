import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';

export class CreateSubmissionPhkResignationDto {
  @ApiProperty({ example: 'example-uuid-123' })
  @IsUUID()
  @IsOptional()
  id: string;

  @ApiProperty({
    description: 'UUID of the related PHK submission',
    example: '9fa2b1f8-dc53-48f2-b66e-9f75bd6c0b2b',
  })
  submission_phk_id: string;

  @ApiProperty({ maxLength: 9 })
  @IsString()
  @Length(1, 9)
  short_nik: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  offboarding_task_file?: string;

  @ApiProperty({ default: false })
  @IsBoolean()
  is_deleted: boolean;
}
