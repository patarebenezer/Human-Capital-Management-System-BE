import { PartialType } from '@nestjs/swagger';
import { CreateEthicsLhppDto } from './create-ethics-lhpp.dto';

export class UpdateEthicsLhppDto extends PartialType(CreateEthicsLhppDto) {}
