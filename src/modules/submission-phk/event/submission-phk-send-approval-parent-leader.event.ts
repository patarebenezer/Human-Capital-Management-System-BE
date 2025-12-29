import { HcEmployeeDetailDto } from 'src/modules/hc-employee/dto/detail-hc-employee';
import { HcEmployeeDto } from 'src/modules/hc-employee/dto/hc-employee';
import { SubmissionPhk } from '../entities/submission-phk.entity';

export class SubmissionPhkSendApprovalIndirectLeaderEvent {
  constructor(
    public readonly submissionPhk: SubmissionPhk,
    public readonly approver: HcEmployeeDto | HcEmployeeDetailDto,
  ) {}
}
