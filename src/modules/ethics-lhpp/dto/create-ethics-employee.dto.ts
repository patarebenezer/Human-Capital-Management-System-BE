import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { CreateEmployeeDto } from 'src/modules/employee/dto/create-employee.dto';
import { EmployeeType } from 'src/shared/utils/enum';

export class CreateEthicsEmployeeDto extends PartialType(CreateEmployeeDto) {
  @ApiProperty({
    example: EmployeeType.EMPLOYEE,
  })
  @IsNotEmpty()
  @IsEnum(EmployeeType)
  type_employee: string;
}
