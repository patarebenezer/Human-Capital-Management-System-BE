import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { EmployeeService } from '../employee/employee.service';
import { OffboardingTaskBillPaymentService } from '../offboarding-task-bill-payment/offboarding-task-bill-payment.service';
import { OffboardingTaskDcppDocumentService } from '../offboarding-task-dcpp-document/offboarding-task-dcpp-document.service';
import { OffboardingTaskReturnAssetsService } from '../offboarding-task-return-assets/offboarding-task-return-assets.service';
import { SubmissionPhkService } from '../submission-phk/submission-phk.service';

@Injectable()
export class OffBoardingTaskService {
  constructor(
    @Inject(forwardRef(() => SubmissionPhkService))
    private readonly submissionPhkService: SubmissionPhkService,
    private readonly paymentService: OffboardingTaskBillPaymentService,
    private readonly returnAssetsService: OffboardingTaskReturnAssetsService,
    private readonly dcppService: OffboardingTaskDcppDocumentService,

    private readonly employeeService: EmployeeService,
  ) {}

  async find(nik: string, agata: AgataHeaders) {
    const submissionPhkList = await this.submissionPhkService.findAll(nik);
    const dataPhk = this.guardNotFound(submissionPhkList.data, nik);

    const isIdConfirmed = await this.checkConfirmation(nik);
    const [isBillPayment, isReturnAssets, isDCPPP] = await Promise.all([
      this.paymentService.progressByPhk(dataPhk.id, agata),
      this.returnAssetsService.getProgressByPhk(dataPhk.id, agata),
      this.dcppService.getProgressByPhk(dataPhk.id),
    ]);

    const base = this.buildBaseResult(dataPhk, isIdConfirmed);

    const resultResp =
      dataPhk.submission_phk_type_code === 'PHK_PENSIUN'
        ? this.buildPensionProgress(
            base,
            submissionPhkList.data.length > 0,
            isIdConfirmed,
            isReturnAssets,
            isDCPPP,
          )
        : this.buildGeneralProgress(
            base,
            submissionPhkList.data.length > 0,
            isIdConfirmed,
            isBillPayment,
            isReturnAssets,
          );

    resultResp.offboarding_task_status = this.setFinalStatus(
      resultResp.progress,
    );
    return resultResp;
  }

  private guardNotFound(list: any[], nik: string) {
    if (list.length === 0)
      throw new Error(`Task Progress from nik ${nik} not found`);
    return list[0];
  }

  private async checkConfirmation(nik: string) {
    const oc = await this.employeeService.findIntern(nik);
    return oc?.confirmed || false;
  }

  private buildBaseResult(dataPhk: any, idConfirmed: boolean) {
    return {
      submission_phk_id: dataPhk.id,
      type_phk: dataPhk.submission_phk_type_code,
      status_phk: dataPhk.submissionStatus,
      nik: dataPhk.short_nik,
      name: dataPhk.name,
    };
  }

  private buildPensionProgress(
    base: any,
    exists: boolean,
    idConfirmed: boolean,
    isReturnAssets: boolean,
    isDCPPP: boolean,
  ) {
    return {
      ...base,
      progress: {
        offboarding_confirmation_identity: {
          available: exists,
          status: idConfirmed ? 'completed' : 'notcompleted',
        },
        offboarding_return_assets: {
          available: idConfirmed,
          status: idConfirmed && isReturnAssets ? 'completed' : 'notcompleted',
        },
        offboarding_dcpp_documents: {
          available: isReturnAssets,
          status: isDCPPP && isReturnAssets ? 'completed' : 'notcompleted',
        },
      },
      offboarding_task_status: null,
    };
  }

  private buildGeneralProgress(
    base: any,
    exists: boolean,
    idConfirmed: boolean,
    isBillPayment: boolean,
    isReturnAssets: boolean,
  ) {
    return {
      ...base,
      progress: {
        offboarding_confirmation_identity: {
          available: exists,
          status: idConfirmed ? 'completed' : 'notcompleted',
        },
        offboarding_bill_payment: {
          available: idConfirmed,
          status: isBillPayment && idConfirmed ? 'completed' : 'notcompleted',
        },
        offboarding_return_assets: {
          available: idConfirmed && isBillPayment,
          status:
            isReturnAssets && isBillPayment && idConfirmed
              ? 'completed'
              : 'notcompleted',
        },
      },
      offboarding_task_status: null,
    };
  }

  setFinalStatus(progress: { [key: string]: { status: string } }) {
    return Object.values(progress).every(
      (item) => item?.status === 'completed',
    );
  }
}
