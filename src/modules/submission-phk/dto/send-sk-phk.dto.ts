import {
  ApiProperty,
  ApiPropertyOptional,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Transform, Type, plainToInstance } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { SendSkPhkAbsenDto } from 'src/modules/submission-phk-absen/dto/send-sk-phk-absen.dto';
import { SendSkPhkSickDto } from 'src/modules/submission-phk-sick/dto/send-sk-phk-sick.dto';
import { CreateTembusanDto } from 'src/modules/tembusan/dto/create-tembusan.dto';
import { UpdateTembusanDto } from 'src/modules/tembusan/dto/update-tembusan.dto';
import { SendSkPhkRetireDto } from '../../submission-phk-retire/dto/send-sk-phk-retire.dto';
import { CreateSkPhkFileDto } from './create-sk-phk-file.dto';
import { CreateSubmissionPhkDto } from './create-submission-phk.dto';

export class SendSkPhkDto extends CreateSkPhkFileDto {
  @ApiPropertyOptional({
    type: PartialType(
      PickType(CreateSubmissionPhkDto, ['start_date'] as const),
    ),
  })
  @IsOptional()
  @ValidateNested()
  @Type(() =>
    PartialType(PickType(CreateSubmissionPhkDto, ['start_date'] as const)),
  )
  @Transform(({ value }) => {
    return plainToInstance(
      PartialType(PickType(CreateSubmissionPhkDto, ['start_date'] as const)),
      JSON.parse(value),
    );
  })
  submissionPhk: Partial<Pick<CreateSubmissionPhkDto, 'start_date'>>;

  @ApiPropertyOptional({
    type: () => SendSkPhkSickDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SendSkPhkSickDto)
  @Transform(({ value }) => {
    return plainToInstance(SendSkPhkSickDto, JSON.parse(value));
  })
  submissionPhkSick: SendSkPhkSickDto;

  @ApiPropertyOptional({
    type: () => SendSkPhkRetireDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SendSkPhkRetireDto)
  @Transform(({ value }) => {
    return plainToInstance(SendSkPhkRetireDto, JSON.parse(value));
  })
  submissionPhkRetire: SendSkPhkRetireDto;

  @ApiPropertyOptional({
    type: () => SendSkPhkAbsenDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SendSkPhkAbsenDto)
  @Transform(({ value }) => {
    return plainToInstance(SendSkPhkAbsenDto, JSON.parse(value));
  })
  submissionPhkAbsen: SendSkPhkAbsenDto;

  @ApiProperty({
    type: () => CreateTembusanDto,
    isArray: true,
  })
  @IsOptional()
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
  tembusan: UpdateTembusanDto[];
}
