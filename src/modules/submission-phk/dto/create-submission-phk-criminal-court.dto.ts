import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type, plainToInstance } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { CreateSubmissionPhkCourtDto } from 'src/modules/submission-phk-criminal-court/dto/create-submission-phk-criminal-court.dto';
import { CreateTembusanDto } from 'src/modules/tembusan/dto/create-tembusan.dto';
import { CreateSubmissionPhkDto } from './create-submission-phk.dto';

export class CreateSubmissionPhkSubmissionPhkCourtDto {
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
    type: CreateSubmissionPhkCourtDto,
  })
  @ValidateNested()
  @Type(() => CreateSubmissionPhkCourtDto)
  @Transform(({ value }) => {
    return plainToInstance(CreateSubmissionPhkCourtDto, JSON.parse(value));
  })
  submissionPhkCourt: CreateSubmissionPhkCourtDto;

  @ApiProperty({
    type: () => CreateTembusanDto,
    isArray: true,
    required: false,
  })
  @ValidateNested({ each: true })
  @Type(() => CreateTembusanDto)
  @IsOptional()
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

  @ApiProperty({
    description: 'indictmentLetterFiles',
    type: 'string',
    format: 'binary',
    required: true,
  })
  indictmentLetterFiles?: Express.Multer.File[];
}
