import { HcEmployeeDto } from 'src/modules/hc-employee/dto/hc-employee';
import { SubmissionPhk } from '../entities/submission-phk.entity';

export class SubmissionPhkAllAdminEvent {
  constructor(
    public readonly submissionPhk: SubmissionPhk,
    public readonly admins: HcEmployeeDto[],
  ) {}
}
