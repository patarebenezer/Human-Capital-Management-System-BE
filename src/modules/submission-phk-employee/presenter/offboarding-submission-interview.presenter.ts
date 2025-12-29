import { CreateOffboardingSubmissionInterviewDto } from '../dto/create-offboarding-submission-interview.dto';

export class OffboardingSubmissionInterviewPresenter {
  submission_phk_id: string;
  offboarding_question_group_id: string;
  offboarding_question_id: string;
  offboarding_answer_id: string;
  interview_type: string;
  answer_of_question: string;
  answer_of_additional_question: string;

  static mapToOffboardingSubmissionInterviewPresenter(
    dto: CreateOffboardingSubmissionInterviewDto,
  ): OffboardingSubmissionInterviewPresenter {
    return {
      submission_phk_id: dto.submission_phk_id,
      offboarding_question_group_id: dto.offboarding_question_group_id,
      offboarding_question_id: dto.offboarding_question_id,
      offboarding_answer_id: dto.offboarding_answer_id,
      interview_type: dto.interview_type,
      answer_of_question: dto.answer_of_question,
      answer_of_additional_question: dto.answer_of_additional_question,
    };
  }
}
