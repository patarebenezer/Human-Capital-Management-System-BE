import { HistorySubmissionPhk } from 'src/modules/history-submission-phk/entities/history-submission-phk.entity';

export class HistorySubmissionPhkPresenter {
  id: string;
  submissionPhkId: string;
  shortNik: string;
  name: string;
  status: string;
  comment?: string;
  createdAt: Date;

  static mapToHistorySubmissionPhkPresenter(
    historySubmissionPhk: HistorySubmissionPhk[],
  ): HistorySubmissionPhkPresenter[] {
    return historySubmissionPhk.map((history) => {
      const createdBy = JSON.parse(history.createdBy as unknown as string);
      return {
        id: history.id,
        submissionPhkId: history.submissionPhkId,
        shortNik: createdBy.shortNik,
        name: createdBy.name,
        status: history.status,
        comment: history.comment,
        createdAt: history.createdAt,
      };
    });
  }
}
