import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';
import { PaginationParamsDto } from 'src/shared/dto/pagination.dto';

export class FindApprovalSubmissionPhk extends PaginationParamsDto {
  @ApiProperty({ required: false, description: 'Employee short NIK' })
  @IsOptional()
  @IsString()
  short_nik?: string;

  @ApiProperty({ required: false, description: 'PHK start date' })
  @IsOptional()
  @IsDateString()
  tanggalMulaiPhk?: Date;

  @ApiProperty({ required: false, description: 'Submission date' })
  @IsOptional()
  @IsDateString()
  tanggalPengajuan?: Date;

  @ApiProperty({ required: false, description: 'Applicant name' })
  @IsOptional()
  @IsString()
  applicant?: string;

  @ApiProperty({ required: false, description: 'Submission PHK status' })
  @IsOptional()
  @IsString()
  submission_phk_status?: string;

  @ApiProperty({ required: false, description: 'PHK type code' })
  @IsOptional()
  @IsString()
  submission_phk_type_code?: string;
}
