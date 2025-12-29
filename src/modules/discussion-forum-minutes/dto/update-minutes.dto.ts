import { PartialType } from '@nestjs/swagger';
import { CreateMinutesDto } from './create-minutes.dto';

export class UpdateMinutesDto extends PartialType(CreateMinutesDto) {}
