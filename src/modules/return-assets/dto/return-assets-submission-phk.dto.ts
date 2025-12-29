import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class ReturnAssetsSubmissionPhkDto {
  @ApiProperty({ example: 'example-uuid-question-001' })
  @IsUUID()
  submission_phk_id: string;
}
