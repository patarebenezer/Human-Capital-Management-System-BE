import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { CreateEmployeeDto } from 'src/modules/employee/dto/create-employee.dto';
import { ApproverPosition } from 'src/shared/utils/enum';

export class CreateForumMemberDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  id?: string;
  @ApiProperty({
    description: 'Forum member position',
    enum: ApproverPosition,
  })
  @IsNotEmpty()
  @IsEnum(ApproverPosition)
  position: ApproverPosition;

  @ApiProperty({
    description: 'Forum member employee',
    type: CreateEmployeeDto,
  })
  @IsNotEmpty()
  employee: CreateEmployeeDto;
}
