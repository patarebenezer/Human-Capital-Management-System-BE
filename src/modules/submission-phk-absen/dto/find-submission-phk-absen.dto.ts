import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationParamsDto } from 'src/shared/dto/pagination.dto';
import {
  SubmissionPhkAbsenStageEnum,
  SubmissionPhkAbsenStatusEnum,
} from 'src/shared/utils/enum';

export class FindSubmissionPhkAbsenDto extends PaginationParamsDto {
  leaderShortNik: string;

  @ApiPropertyOptional({
    description: 'Short NIK of the employee',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  short_nik?: string;

  @ApiPropertyOptional({
    description: 'Name of the employee',
    example: 'John Doe',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Current stage of the call letter',
    example: SubmissionPhkAbsenStageEnum.STAGE_1,
  })
  @IsOptional()
  @IsEnum(SubmissionPhkAbsenStageEnum)
  callStage?: SubmissionPhkAbsenStageEnum;

  @ApiPropertyOptional({
    description: 'Current status of the call letter',
    example: SubmissionPhkAbsenStatusEnum.PENDING,
  })
  @IsOptional()
  @IsEnum(SubmissionPhkAbsenStatusEnum)
  callStatus?: SubmissionPhkAbsenStatusEnum;
}
