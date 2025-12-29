import { PartialType } from '@nestjs/swagger';
import { CreateOffboardingSubmissionInterviewDetailDto } from './create-offboarding-submission-interview-detail.dto';

export class FindAllOffboardingSubmissionInterviewDetailDto extends PartialType(
  CreateOffboardingSubmissionInterviewDetailDto,
) {}

export class FindOneOffboardingSubmissionInterviewDetailDto extends FindAllOffboardingSubmissionInterviewDetailDto {}
