import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateJobRoleDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  role_id: string;

  @ApiProperty()
  @IsString()
  sso_role_code: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  organization_code?: string;
}
