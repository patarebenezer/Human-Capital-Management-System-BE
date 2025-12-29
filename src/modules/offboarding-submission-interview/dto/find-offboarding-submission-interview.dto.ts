import { PartialType } from '@nestjs/swagger';
import { CreateOffboardingSubmissionInterviewDto } from './create-offboarding-submission-interview.dto';

export class FindAllOffboardingSubmissionInterviewDto extends PartialType(
  CreateOffboardingSubmissionInterviewDto,
) {}

export class FindOneOffboardingSubmissionInterviewDto extends FindAllOffboardingSubmissionInterviewDto {}
