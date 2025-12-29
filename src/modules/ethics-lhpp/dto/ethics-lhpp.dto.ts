import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';
import { CreateEthicsLhppDto } from './create-ethics-lhpp.dto';

export class EthicsLhppDto extends PartialType(
  OmitType(CreateEthicsLhppDto, ['employees']),
) {
  @ApiProperty({
    type: String,
  })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}
