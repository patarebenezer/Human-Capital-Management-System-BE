import { IsBoolean, IsString, IsUUID } from 'class-validator';

export class UpdateSingleRoleAccessDto {
  @IsUUID('4', { message: 'menu_id must be a valid UUID' })
  menu_id: string;

  @IsBoolean()
  is_access_menu: boolean;
}

export class UpdateBulkRoleAccessDto {
  @IsString()
  roleId: string;

  data: UpdateSingleRoleAccessDto[];
}
