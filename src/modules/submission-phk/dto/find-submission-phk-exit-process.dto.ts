import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { PengajuEnum } from 'src/shared/utils/enum';

export class FindSubmissionPhkExitTrackingDto extends PaginationParamsDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  short_nik?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  submission_phk_category_code?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  submission_phk_type_code?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  submission_phk_status?: string;

  @ApiPropertyOptional({
    enum: PengajuEnum,
    enumName: 'PengajuEnum',
    description: 'Pengaju Enum',
    example: PengajuEnum.ADMIN,
  })
  @IsEnum(PengajuEnum)
  @IsOptional()
  applicant?: PengajuEnum;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  submission_date?: string;
}
