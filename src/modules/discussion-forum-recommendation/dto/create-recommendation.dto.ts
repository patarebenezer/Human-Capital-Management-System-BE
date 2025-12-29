import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { EmployeeDto } from 'src/modules/employee/dto/employee.dto';
import { EthicsLhppDto } from 'src/modules/ethics-lhpp/dto/ethics-lhpp.dto';
import { CompanyLossDto } from './company-loss.dto';

export class CreateRecommendationDto {
  @ApiProperty({
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  aggravating_factors: string[];

  @ApiProperty({
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  mitigating_factors?: string[];

  @ApiPropertyOptional({
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  method_of_operations?: string[];

  @ApiPropertyOptional({
    type: String,
  })
  @IsString()
  @IsOptional()
  labor_opinion?: string;

  @ApiPropertyOptional({
    type: Number,
  })
  @IsNumber()
  @IsOptional()
  settlement_money?: number;

  @ApiPropertyOptional({
    type: Number,
  })
  @IsNumber()
  @IsOptional()
  actual_material_loss?: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsString()
  @IsOptional()
  non_material_loss?: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  sanction?: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  consequence?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsString()
  @IsOptional()
  chronology_notes?: string;

  @ApiPropertyOptional({
    type: [CompanyLossDto],
  })
  @IsOptional()
  @Type(() => CompanyLossDto)
  company_losses?: CompanyLossDto[];

  @ApiProperty({
    type: EmployeeDto,
  })
  @Type(() => EmployeeDto)
  @IsNotEmpty()
  employee: EmployeeDto;

  @ApiProperty({
    type: EthicsLhppDto,
  })
  @Type(() => EthicsLhppDto)
  @IsNotEmpty()
  lhpp: EthicsLhppDto;
}
