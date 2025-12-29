import { HcEmployeeLeaderDefinitifDto } from 'src/modules/hc-employee/dto/hc-leader-definitif';
import { SubmissionPhkDetailDto } from '../dto/submission-phk.dto';

export class SubmissionPhkApprovalLeaderEvent {
  constructor(
    public readonly leader: HcEmployeeLeaderDefinitifDto,
    public readonly submissionPhk: SubmissionPhkDetailDto,
  ) {}
}
