import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsNumber, IsString } from 'class-validator';

export class CreateSubmissionPhkAbsenDto {
  @ApiProperty({
    description: 'Short NIK of the employee',
    example: '1234567890',
  })
  @IsString()
  shortNik: string;

  @ApiProperty({
    description: 'Short NIK of the leader',
    example: '0987654321',
  })
  @IsString()
  leaderShortNik: string;

  @ApiProperty({
    description: 'Name of the employee',
    example: 'John Doe',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Email of the employee',
    example: 'john.doe@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Count of absences',
    example: 2,
  })
  @IsNumber()
  @Type(() => Number)
  absentCount: number;
}
