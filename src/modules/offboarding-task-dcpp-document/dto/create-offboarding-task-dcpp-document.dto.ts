import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { DraftStatus } from 'src/shared/utils/enum';

export class CreateOffboardingTaskDcppDocumentDto {
  @ApiProperty({ required: false, default: '' })
  @IsUUID()
  @IsOptional()
  id: string | null;

  @ApiProperty({
    description: 'UUID of the related PHK submission',
    example: '9fa2b1f8-dc53-48f2-b66e-9f75bd6c0b2b',
  })
  submission_phk_id: string;

  @ApiProperty({ maxLength: 9, default: 'P93243' })
  @IsString()
  @IsNotEmpty()
  short_nik: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  sk_employee_candidate: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  ktp: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  taspen_participant_document: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  child_birth_document: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  personal_bank_document: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  sk_position: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  family_card_document: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  marriage_document: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  profile_image: string;

  @ApiProperty({ required: false, default: '' })
  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  isDeleted?: boolean;

  @ApiProperty({
    example: 'DRAFT',
    enum: DraftStatus,
  })
  @IsEnum(DraftStatus)
  draft_status: DraftStatus;

  @ApiProperty({ required: false, default: '' })
  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @IsString()
  comment?: string;
}
