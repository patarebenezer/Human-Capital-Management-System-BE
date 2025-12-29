import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { CreateOffboardingTaskDcppDocumentDto } from './create-offboarding-task-dcpp-document.dto';

export class FindOffboardingTaskDcppDocumentDto {
  @ApiProperty({
    description: 'UUID of the related PHK submission',
    example: '9fa2b1f8-dc53-48f2-b66e-9f75bd6c0b2b',
  })
  @IsUUID()
  submission_phk_id?: string;
}

export class FindOneOffboardingTaskDcppDocumentDto extends PartialType(
  CreateOffboardingTaskDcppDocumentDto,
) {}
