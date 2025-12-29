import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';
import { CreateEmployeeDto } from './create-employee.dto';

export class EmployeeDto extends PartialType(CreateEmployeeDto) {
  @ApiProperty({
    type: String,
  })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}
