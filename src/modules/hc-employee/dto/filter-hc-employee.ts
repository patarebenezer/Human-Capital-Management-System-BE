import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';
import { PaginationParamsDto } from 'src/shared/dto/pagination.dto';

export class FilterHcEmployeeDto extends PaginationParamsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  organization_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  position_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  branch_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  job_grade_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  job_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  short_nik?: string;
}

export class FilterListAllHcEmployeeDto extends PaginationParamsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  payroll_area_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  job_grade_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  job_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  position_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  status_id?: string[];
}

export class FilterHcEmployeeParametersDto extends PaginationParamsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  organization_code?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [value];
    } else return value;
  })
  position_code?: string[];
}

export class FilterHcEmployeeOrganizationDto extends PaginationParamsDto {
  @ApiProperty()
  @IsString()
  organization_name?: string;
}

export class FilterHcEmployeeOrganizationChildrenDto extends PaginationParamsDto {
  @ApiProperty()
  @IsString()
  parent_code?: string;
}
