import { SubmissionPhk } from 'src/modules/submission-phk/entities/submission-phk.entity';
import { AgataHeaders } from 'src/shared/interface/agata.interface';

export class SubmissionPhkAbsenApprovalEvent {
  constructor(
    public readonly submissionPhk: SubmissionPhk,
    public readonly isApproved: boolean,
    public readonly agata: AgataHeaders,
  ) {}
}
