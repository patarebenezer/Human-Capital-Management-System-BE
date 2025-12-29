import { Employee } from 'src/modules/employee/entities/employee.entity';
import { SubmissionPhk } from '../entities/submission-phk.entity';

export class SubmissionPhkSendEvent {
  constructor(
    public readonly employee: Employee,
    public readonly submissionPhk: SubmissionPhk,
    public readonly file: Express.Multer.File,
  ) {}
}
