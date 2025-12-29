import { ApiProperty } from '@nestjs/swagger';
import { plainToInstance, Transform, Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { CreateSubmissionPhkViolationDto } from 'src/modules/submission-phk-violation/dto/create-submission-phk-violation.dto';
import { CreateTembusanDto } from 'src/modules/tembusan/dto/create-tembusan.dto';
import { CreateSubmissionPhkDto } from './create-submission-phk.dto';

export class CreateSubmissionPhkSubmissionPhkViolationDto {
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
    type: CreateSubmissionPhkViolationDto,
  })
  @ValidateNested()
  @Type(() => CreateSubmissionPhkViolationDto)
  @Transform(({ value }) => {
    return plainToInstance(CreateSubmissionPhkViolationDto, JSON.parse(value));
  })
  submissionPhkViolation: CreateSubmissionPhkViolationDto;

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
  tembusan: CreateTembusanDto[];

  @ApiProperty({
    description: 'skPhkFiles',
    type: 'string',
    format: 'binary',
    required: true,
  })
  skPhkFiles?: Express.Multer.File[];
}
