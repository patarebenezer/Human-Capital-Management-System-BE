import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsDate, IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationParamsDto } from 'src/shared/dto/pagination.dto';
import {
  PengajuEnum,
  PhkTypeCodeEnum,
  SubmissionPhkStatus,
} from 'src/shared/utils/enum';
import { CreateSubmissionPhkDto } from './create-submission-phk.dto';

export class FindAllSubmissionPhkDto extends PaginationParamsDto {
  @ApiPropertyOptional({
    description: 'Search by short NIK employee',
  })
  @IsOptional()
  @IsString()
  short_nik?: string;

  @ApiPropertyOptional({
    description: 'Search by start date PHK Submission',
  })
  @IsOptional()
  @IsDate()
  start_date?: Date;

  @ApiPropertyOptional({
    description: 'Search by submission date',
  })
  @IsOptional()
  @IsDate()
  submission_date?: Date;

  @ApiPropertyOptional({
    description: 'Search by status',
  })
  @IsOptional()
  @IsEnum(SubmissionPhkStatus)
  status?: string;

  @ApiPropertyOptional({
    description: 'Search by submission phk type code',
  })
  @IsOptional()
  @IsEnum(PhkTypeCodeEnum)
  submission_phk_type_code?: string;

  @ApiPropertyOptional({
    enum: PengajuEnum,
    enumName: 'PengajuEnum',
    description: 'Pengaju Enum',
    example: PengajuEnum.ADMIN,
  })
  @IsEnum(PengajuEnum)
  @IsOptional()
  applicant?: PengajuEnum;
}

export class FindOneSubmissionPhkDto extends PartialType(
  CreateSubmissionPhkDto,
) {}
