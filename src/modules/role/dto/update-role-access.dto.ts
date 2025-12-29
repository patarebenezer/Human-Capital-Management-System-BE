import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { CreateRoleAccessDto } from './create-role-access.dto';

export class UpdateRoleAccessDto extends CreateRoleAccessDto {
  @ApiProperty()
  @IsUUID('4', { message: 'menu_id must be a valid UUID' })
  @IsNotEmpty()
  @IsOptional()
  menu_id: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsOptional()
  role_id: string;
}
