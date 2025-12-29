import { SubmissionPhkAbsen } from '../entities/submission-phk-absen.entity';

export class SubmissionPhkAbsenSendEvent {
  constructor(
    public readonly submissionPhkAbsen: SubmissionPhkAbsen,
    public readonly file: Express.Multer.File,
  ) {}
}
