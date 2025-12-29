import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateRoleAccessDto {
  @ApiProperty()
  @IsUUID('4', { message: 'menu_id must be a valid UUID' })
  @IsNotEmpty()
  menu_id: string;

  @ApiProperty()
  @IsNotEmpty()
  role_id: string;

  @ApiProperty()
  @IsBoolean()
  is_access_menu: boolean;
}
