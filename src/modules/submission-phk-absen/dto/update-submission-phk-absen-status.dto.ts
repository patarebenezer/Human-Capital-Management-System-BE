import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import {
  SubmissionPhkAbsenStageEnum,
  SubmissionPhkAbsenStatusEnum,
} from 'src/shared/utils/enum';

export class UpdateSubmissionPhkAbsenStatusDto {
  @ApiProperty({
    enum: SubmissionPhkAbsenStatusEnum,
    description: 'Status of the call process',
    example: SubmissionPhkAbsenStatusEnum.STAGE_1_PENDING,
  })
  @IsEnum(SubmissionPhkAbsenStatusEnum)
  callStatus: SubmissionPhkAbsenStatusEnum;

  @ApiProperty({
    enum: SubmissionPhkAbsenStageEnum,
    description: 'Stage of the call process',
    example: SubmissionPhkAbsenStageEnum.STAGE_1,
  })
  @IsEnum(SubmissionPhkAbsenStageEnum)
  callStage: SubmissionPhkAbsenStageEnum;

  stage1FileUrl?: string;
  stage1LetterDateReleased?: Date;
  stage2FileUrl?: string;
  stage2LetterDateReleased?: Date;
  phkFileUrl?: string;
  phkLetterDateReleased?: Date;

  absentCount: number;
  absentCountStage1?: number;
  absentCountStage2?: number;
  absentCountPhkSubmission?: number;
}
