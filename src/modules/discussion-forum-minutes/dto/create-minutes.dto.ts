import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';

export class CreateMinutesDto {
  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiProperty({
    type: Employee,
  })
  @Transform(({ value }) => {
    try {
      return typeof value === 'string' ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  })
  @Type(() => Employee)
  @IsNotEmpty()
  employee: Employee;

  @ApiProperty({
    type: EthicsLhpp,
  })
  @Transform(({ value }) => {
    try {
      return typeof value === 'string' ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  })
  @Type(() => EthicsLhpp)
  @IsNotEmpty()
  lhpp: EthicsLhpp;
}
