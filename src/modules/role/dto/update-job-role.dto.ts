import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';
import { CreateJobRoleDto } from './create-job-role.dto';

export class UpdateJobRoleDto extends CreateJobRoleDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsOptional()
  role_id: string;
}
