import { ApiProperty } from '@nestjs/swagger';
import { plainToInstance, Transform, Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { CreateSubmissionPhkDetainedDto } from 'src/modules/submission-phk-detained/dto/create-submission-phk-detained.dto';
import { CreateTembusanDto } from 'src/modules/tembusan/dto/create-tembusan.dto';
import { CreateSubmissionPhkDto } from './create-submission-phk.dto';

export class CreateSubmissionPhkSubmissionPhkDetainedDto {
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
    type: CreateSubmissionPhkDetainedDto,
  })
  @ValidateNested()
  @Type(() => CreateSubmissionPhkDetainedDto)
  @Transform(({ value }) => {
    return plainToInstance(CreateSubmissionPhkDetainedDto, JSON.parse(value));
  })
  submissionPhkDetained: CreateSubmissionPhkDetainedDto;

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
  skPhkFiles?: Express.Multer.File;

  @ApiProperty({
    description: 'indictmentLetterFiles',
    type: 'string',
    format: 'binary',
    required: true,
  })
  indictmentLetterFiles?: Express.Multer.File[];
}
