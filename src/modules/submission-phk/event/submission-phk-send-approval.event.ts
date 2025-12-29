import { HcEmployeeDetailDto } from 'src/modules/hc-employee/dto/detail-hc-employee';
import { HcEmployeeDto } from 'src/modules/hc-employee/dto/hc-employee';
import { SubmissionPhk } from '../entities/submission-phk.entity';

export class SubmissionPhkSendApprovalEvent {
  constructor(
    public readonly submissionPhk: SubmissionPhk,
    public readonly approver: HcEmployeeDto | HcEmployeeDetailDto,
  ) {}
}
