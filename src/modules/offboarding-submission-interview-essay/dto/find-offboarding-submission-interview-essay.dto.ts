import { PartialType } from '@nestjs/swagger';
import { CreateOffboardingSubmissionInterviewEssayDto } from './create-offboarding-submission-interview-essay.dto';

export class FindAllOffboardingSubmissionInterviewEssayDto extends PartialType(
  CreateOffboardingSubmissionInterviewEssayDto,
) {}

export class FindOneOffboardingSubmissionInterviewEssayDto extends FindAllOffboardingSubmissionInterviewEssayDto {}
