import { ApiProperty } from '@nestjs/swagger';
import { plainToInstance, Transform, Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { CreateEmployeeChildDto } from 'src/modules/employee-child/dto/create-employee-child.dto';
import { CreateEmployeeCoupleDto } from 'src/modules/employee-couple/dto/create-employee-couple.dto';
import { CreateSubmissionPhkDieDto } from 'src/modules/submission-phk-die/dto/create-submission-phk.dto';
import { CreateTembusanDto } from 'src/modules/tembusan/dto/create-tembusan.dto';
import { CreateSubmissionPhkDto } from './create-submission-phk.dto';

export class CreateSubmissionPhkSubmissionPhkDieDto {
  @ApiProperty({
    type: CreateSubmissionPhkDto,
  })
  @ValidateNested()
  @Type(() => CreateSubmissionPhkDto)
  @Transform(({ value }) => {
    return plainToInstance(CreateSubmissionPhkDto, JSON.parse(value));
  })
  submissionPhk: CreateSubmissionPhkDto;

  @ApiProperty({
    type: CreateSubmissionPhkDieDto,
  })
  @ValidateNested()
  @Type(() => CreateSubmissionPhkDieDto)
  @Transform(({ value }) => {
    return plainToInstance(CreateSubmissionPhkDieDto, JSON.parse(value));
  })
  submissionPhkDie: CreateSubmissionPhkDieDto;

  @ApiProperty({
    type: () => CreateEmployeeChildDto,
    isArray: true,
  })
  @ValidateNested({ each: true })
  @Type(() => CreateEmployeeChildDto)
  @Transform(({ value }) => {
    const parseValue = JSON.parse(value);
    let result = [];
    if (Array.isArray(parseValue)) {
      result = parseValue.map((item) =>
        plainToInstance(
          CreateEmployeeChildDto,
          typeof item === 'string' ? JSON.parse(item) : item,
        ),
      );
    } else {
      result = [plainToInstance(CreateEmployeeChildDto, parseValue)];
    }
    return result;
  })
  @Transform(({ value }) => {
    return Array.isArray(value) ? value : [value];
  })
  employeeChilds: CreateEmployeeChildDto[];

  @ApiProperty({
    type: CreateEmployeeCoupleDto,
  })
  @ValidateNested()
  @Type(() => CreateEmployeeCoupleDto)
  @Transform(({ value }) => {
    return plainToInstance(CreateEmployeeCoupleDto, JSON.parse(value));
  })
  employeeCouple: CreateEmployeeCoupleDto;

  @ApiProperty({
    type: () => CreateTembusanDto,
    isArray: true,
  })
  @ValidateNested({ each: true })
  @Type(() => CreateTembusanDto)
  @Transform(({ value }) => {
    if (value) {
      const parseValue = JSON.parse(value);
      let result = [];
      if (Array.isArray(parseValue)) {
        result = parseValue.map((item) =>
          plainToInstance(
            CreateTembusanDto,
            typeof item === 'string' ? JSON.parse(item) : item,
          ),
        );
      } else {
        result = [plainToInstance(CreateTembusanDto, parseValue)];
      }
      return result;
    }
  })
  @Transform(({ value }) => {
    return Array.isArray(value) ? value : [value];
  })
  @IsOptional()
  tembusan: CreateTembusanDto[];

  @ApiProperty({
    description: 'dokumenAktaKematianFiles',
    type: 'string',
    format: 'binary',
    required: true,
  })
  dokumenAktaKematianFiles?: Express.Multer.File[];

  @ApiProperty({
    description: 'skPhkFiles',
    type: 'string',
    format: 'binary',
    required: true,
  })
  skPhkFiles?: Express.Multer.File[];
}
