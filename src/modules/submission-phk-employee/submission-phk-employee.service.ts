import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';
import { eventNames, responseMessage } from 'src/shared/utils/constant';
import { ErrorException } from 'src/shared/utils/custom.exceptions';
import {
  DraftStatus,
  PengajuEnum,
  PhkCategoryCodeEnum,
  PhkCategoryNameEnum,
  PhkTypeCodeEnum,
  PhkTypeNameEnum,
  StatusInterviewTypeSoal,
  SubmissionPhkStatus,
} from 'src/shared/utils/enum';
import { Repository } from 'typeorm';
import { ApprovalSubmissionPhkService } from '../approval-submission-phk/approval-submission-phk.service';
import { EmployeeService } from '../employee/employee.service';
import { Employee } from '../employee/entities/employee.entity';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { OffBoardingQuestion } from '../offboarding-question/entities/offboarding-question.entity';
import { OffboardingSubmissionInterviewDetail } from '../offboarding-submission-interview-detail/entities/offboarding-submission-interview-detail.entity';
import { OffboardingSubmissionInterviewEssayService } from '../offboarding-submission-interview-essay/offboarding-submission-interview-essay.service';
import { OffboardingSubmissionInterview } from '../offboarding-submission-interview/entities/offboarding-submission-interview.entity';
import { OffboardingSubmissionInterviewService } from '../offboarding-submission-interview/offboarding-submission-interview.service';
import { SubmissionPhkResignation } from '../submission-phk-resignation/entities/submission-phk-resignation.entity';
import { SubmissionPhkRetire } from '../submission-phk-retire/entities/submission-phk-retire.entity';
import { SubmissionPhkSick } from '../submission-phk-sick/entities/submission-phk-sick.entity';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import { CreateOffboardingInterviewLikertScaleDto } from './dto/create-offboarding-interview-likert-scale.dto';
import { CreateOffboardingSubmissionInterviewDto } from './dto/create-offboarding-submission-interview.dto';
import { CreateSubmissionPhkEmployeeDto } from './dto/create-submission-phk-employee.dto';
import { FindSubmissionPhkEmployeeRetireDto } from './dto/find-submission-phk-employee-retire.dto';
import { FindSubmissionPhkEmployeeDto } from './dto/find-submission-phk-employee.dto';
import { OffboardingSubmissionPhkSickFile } from './dto/offboarding-submission-phk-sick-file.dto';
import { SubmissionPhkDetailDto } from './dto/submission-phk.dto';
import { SubmissionPhkApprovalLeaderEvent } from './event/submission-phk-leader.event';
import { EmployeeSubmissionPhkDetailPresenter } from './presenter/submission-employee-detail.presenter';

@Injectable()
export class SubmissionPhkEmployeeService {
  constructor(
    @InjectRepository(SubmissionPhk)
    private readonly SubmissionPhkEmployeeRepository: Repository<SubmissionPhk>,
    @InjectRepository(OffboardingSubmissionInterviewDetail)
    private readonly OffboardingSubmissionInterviewDetailRepository: Repository<OffboardingSubmissionInterviewDetail>,

    @InjectRepository(OffboardingSubmissionInterview)
    private readonly OffboardingSubmissionInterviewRepository: Repository<OffboardingSubmissionInterview>,

    private readonly offboardingSubmissionInterviewEssayService: OffboardingSubmissionInterviewEssayService,
    private readonly OffboardingSubmissionInterviewService: OffboardingSubmissionInterviewService,
    private readonly hcEmployeeService: HcEmployeeService,

    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    private readonly employeeService: EmployeeService,

    @InjectRepository(SubmissionPhkResignation)
    private readonly SubmissionPhkResignationRepository: Repository<SubmissionPhkResignation>,
    @InjectRepository(SubmissionPhkSick)
    private readonly SubmissionPhkSickRepository: Repository<SubmissionPhkSick>,
    @InjectRepository(OffBoardingQuestion)
    private readonly offboardingQuestionRepository: Repository<OffBoardingQuestion>,

    @InjectRepository(SubmissionPhkRetire)
    private readonly SubmissionPhkRetireRepository: Repository<SubmissionPhkRetire>,

    private readonly ApprovalSubmissionPhkService: ApprovalSubmissionPhkService,

    private readonly eventEmitter: EventEmitter2,

    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
  ) {}

  async getEmployeeByNik(short_nik: string, agata: AgataHeaders) {
    const employee = await this.hcEmployeeService.getEmployeeByNik(
      short_nik,
      agata,
    );

    const employee_position =
      await this.hcEmployeeService.getPositionDefinitifByNik(short_nik, agata);

    if (!employee?.leader_code) {
      throw new ErrorException(
        responseMessage.BAD_REQUEST,
        `Leader with code ${employee.leader_code} not found`,
      );
    }

    const indirect_leader =
      await this.hcEmployeeService.getLeaderDefinitifByNik(
        employee.leader_code,
        agata,
      );

    const employeeData =
      EmployeeSubmissionPhkDetailPresenter.mapToEmployeeSubmissionPhkDetailPresenter(
        employee,
        employee_position,
        indirect_leader,
      );

    return employeeData;
  }

  async createSubmissionPhkEmployee(
    file: OffboardingSubmissionPhkSickFile,
    data: CreateSubmissionPhkEmployeeDto,
    agata: AgataHeaders,
  ) {
    const checkSubmissionPhk =
      await this.SubmissionPhkEmployeeRepository.findOne({
        where: { short_nik: data.short_nik },
      });

    const employeeData = await this.getEmployeeByNik(data.short_nik, agata);

    if (!checkSubmissionPhk) {
      await this.employeeService.create(employeeData);

      let submissionPhk = this.SubmissionPhkEmployeeRepository.create({
        ...data,
        leader_nik: employeeData.leader_code,
        indirect_leader_nik: employeeData.indirect_leader_code,
        name: employeeData.name,
        job_grade_code: employeeData.job_grade_code,
        corporate_band_code: employeeData.corporate_band_code,
        submission_phk_category_code: PhkCategoryCodeEnum.VOLUNTARY,
        submission_phk_category_name: PhkCategoryNameEnum.VOLUNTARY,
        applicant: PengajuEnum.MANDIRI,
      });

      let savedSubmissionPhk =
        await this.SubmissionPhkEmployeeRepository.save(submissionPhk);

      if (submissionPhk.draft_status === DraftStatus.SUBMITTED) {
        submissionPhk = {
          ...savedSubmissionPhk,
          submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_ATASAN,
        };

        savedSubmissionPhk =
          await this.SubmissionPhkEmployeeRepository.save(submissionPhk);

        await this.ApprovalSubmissionPhkService.create({
          submissionPhkId: savedSubmissionPhk.id,
          shortNik: employeeData.leader_code,
          positionCode: employeeData.leader?.position_code,
        });

        this.eventEmitter.emit(
          eventNames.submissionPhkSendApprovalLeader,
          new SubmissionPhkApprovalLeaderEvent(
            employeeData.leader,
            submissionPhk,
          ),
        );
      }

      await this.createSubmissionPhkEmployeeRelation(
        savedSubmissionPhk,
        data.offboarding_submission_interview,
        file,
      );

      return `Submission PHK with NIK ${data.short_nik} is created.`;
    }

    const checkApprovalSubmission =
      await this.ApprovalSubmissionPhkService.findBySubmissionPhkId(
        checkSubmissionPhk.id,
      );

    if (
      checkSubmissionPhk.draft_status === DraftStatus.DRAFT ||
      checkSubmissionPhk.submissionStatus ===
        SubmissionPhkStatus.SUBMISSION_PHK_DITOLAK
    ) {
      const { offboarding_submission_interview, ...dataWithoutInterview } =
        data;

      const submissionPhk = this.SubmissionPhkEmployeeRepository.create({
        ...checkSubmissionPhk,
        ...dataWithoutInterview,
      });

      const savedSubmissionPhk =
        await this.SubmissionPhkEmployeeRepository.save(submissionPhk);

      await this.updateSubmissionPhkEmployeeRelation(
        savedSubmissionPhk,
        data.offboarding_submission_interview,
        file,
      );

      if (savedSubmissionPhk.draft_status === DraftStatus.SUBMITTED) {
        const updateSubmissionPhkStatus =
          this.SubmissionPhkEmployeeRepository.create({
            submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_ATASAN,
          });
        await this.SubmissionPhkEmployeeRepository.update(
          savedSubmissionPhk.id,
          updateSubmissionPhkStatus,
        );

        if (!checkApprovalSubmission || checkApprovalSubmission.length === 0) {
          await this.ApprovalSubmissionPhkService.create({
            submissionPhkId: savedSubmissionPhk.id,
            shortNik: employeeData.leader_code,
            positionCode: employeeData.leader?.position_code,
            isApproved: null,
          });
        }

        this.eventEmitter.emit(
          eventNames.submissionPhkSendApprovalLeader,
          new SubmissionPhkApprovalLeaderEvent(
            employeeData.leader,
            savedSubmissionPhk,
          ),
        );
      }

      return `Submission PHK with NIK ${data.short_nik} is updated.`;
    }

    // If exist and not draft, throw error
    throw new ErrorException(
      responseMessage.BAD_REQUEST,
      `Submission PHK with NIK ${data.short_nik} already exists.`,
    );
  }

  private async createSubmissionPhkEmployeeRelation(
    data: SubmissionPhkDetailDto,
    submissionInterviw: CreateOffboardingSubmissionInterviewDto[],
    file: OffboardingSubmissionPhkSickFile,
  ) {
    try {
      switch (data.submission_phk_type_code) {
        case PhkTypeCodeEnum.PHK_UNDUR_DIRI: {
          const submissionPhkResignation =
            this.SubmissionPhkResignationRepository.create({
              submission_phk_id: data.id,
              short_nik: data.short_nik,
              is_deleted: false,
            });

          await this.SubmissionPhkResignationRepository.save(
            submissionPhkResignation,
          );

          await this.createSubmissionPhkResignationInterview(
            data,
            submissionInterviw,
          );

          break;
        }
        case PhkTypeCodeEnum.PHK_SAKIT:
          await this.saveSubmissionPhkSick(data, file);
          break;
        default:
          break;
      }
    } catch (err) {
      throw new ErrorException(
        responseMessage.BAD_REQUEST,
        `Failed to save child submission: ${err.message}`,
      );
    }
  }

  private async updateSubmissionPhkEmployeeRelation(
    data: SubmissionPhkDetailDto,
    submissionInterviw: CreateOffboardingSubmissionInterviewDto[],
    file: OffboardingSubmissionPhkSickFile,
  ) {
    try {
      switch (data.submission_phk_type_code) {
        case PhkTypeCodeEnum.PHK_UNDUR_DIRI: {
          const checkSubmissionPhkResignation =
            await this.SubmissionPhkResignationRepository.findOne({
              where: {
                short_nik: data.short_nik,
              },
            });
          const submissionPhkResignation =
            this.SubmissionPhkResignationRepository.create({
              ...checkSubmissionPhkResignation,
              submission_phk_id: data.id,
              short_nik: data.short_nik,
            });

          await this.SubmissionPhkResignationRepository.save(
            submissionPhkResignation,
          );

          await this.updateSubmissionPhkResignationInterview(
            data,
            submissionInterviw,
          );

          break;
        }
        case PhkTypeCodeEnum.PHK_SAKIT:
          await this.saveSubmissionPhkSick(data, file);
          break;
        default:
          break;
      }
    } catch (err) {
      throw new ErrorException(
        responseMessage.BAD_REQUEST,
        `Failed to save child submission: ${err.message}`,
      );
    }
  }

  async updateSubmissionPhkResignationInterview(
    submissionPhk: SubmissionPhkDetailDto,
    submission_interview = CreateSubmissionPhkEmployeeDto[
      'offboarding_submission_interview'
    ],
  ) {
    if (!Array.isArray(submission_interview)) {
      return;
    }

    await Promise.all(
      submission_interview.map(async (interview) => {
        interview.isUpdateOffboardingSubmissionInterview = true;
        const errors = await validate(interview);
        if (errors.length > 0) {
          console.warn(
            'Validation Submission PHK Interview Child errors:',
            errors,
          );
        }

        const offboardingQuestion =
          await this.offboardingQuestionRepository.findOne({
            where: { id: interview.offboarding_question_id },
          });

        if (!offboardingQuestion) return;

        const commonInterviewData: CreateOffboardingSubmissionInterviewDto = {
          id: interview.id,
          submission_phk_id: submissionPhk.id,
          offboarding_question_group_id:
            offboardingQuestion.offboarding_question_group_id,
          offboarding_question_id: interview.offboarding_question_id,
          answer_of_question: interview.answer_of_question,
          answer_of_additional_question:
            interview.answer_of_additional_question,
          interview_type: interview.interview_type,
        };

        switch (interview.interview_type) {
          case StatusInterviewTypeSoal.INTERVIEW_TYPE_SOAL_ESSAY:
            await this.offboardingSubmissionInterviewEssayService.create(
              commonInterviewData,
            );
            break;

          case StatusInterviewTypeSoal.INTERVIEW_TYPE_SOAL_LIKERT_SCALE: {
            const offboardingInterview =
              this.OffboardingSubmissionInterviewRepository.create({
                ...commonInterviewData,
                offboarding_answer_id: interview.offboarding_answer_id,
              });
            const savedInterview =
              await this.OffboardingSubmissionInterviewRepository.save(
                offboardingInterview,
              );

            const likertDetails = Array.isArray(
              interview.offboarding_submission_interview_detail,
            )
              ? interview.offboarding_submission_interview_detail
              : [];

            await Promise.all(
              likertDetails.map(async (likertScale) => {
                interview.isUpdateOffboardingSubmissionInterviewLikertScale = true;
                await validate(interview);

                const likertDetailData =
                  this.OffboardingSubmissionInterviewDetailRepository.create({
                    id: likertScale.id,
                    offboarding_submission_interview_id: savedInterview.id,
                    offboarding_question_likert_scale_id:
                      likertScale.offboarding_question_likert_scale_id,
                    offboarding_answer_likert_scale_id:
                      likertScale.offboarding_answer_likert_scale_id,
                    answer_of_question: likertScale.answer_of_question,
                  });
                await this.OffboardingSubmissionInterviewDetailRepository.save(
                  likertDetailData,
                );
              }),
            );
            break;
          }

          default:
            await this.OffboardingSubmissionInterviewService.create({
              ...commonInterviewData,
              offboarding_answer_id: interview.offboarding_answer_id,
            });
        }
      }),
    );
  }

  async createSubmissionPhkResignationInterview(
    submissionPhk: SubmissionPhkDetailDto,
    submission_interview = CreateSubmissionPhkEmployeeDto[
      'offboarding_submission_interview'
    ],
  ) {
    if (!Array.isArray(submission_interview)) {
      return;
    }

    await Promise.all(
      submission_interview.map(async (interview) => {
        const offboardingQuestion =
          await this.offboardingQuestionRepository.findOne({
            where: { id: interview.offboarding_question_id },
          });
        if (!offboardingQuestion) return;

        const commonData: CreateOffboardingSubmissionInterviewDto = {
          submission_phk_id: submissionPhk.id,
          offboarding_question_group_id:
            offboardingQuestion.offboarding_question_group_id,
          offboarding_question_id: interview.offboarding_question_id,
          answer_of_question: interview.answer_of_question,
          answer_of_additional_question:
            interview.answer_of_additional_question,
          interview_type: interview.interview_type,
          offboarding_answer_id: interview.offboarding_answer_id ?? null,
          offboarding_submission_interview_detail:
            interview.offboarding_submission_interview_detail ?? [],
        };

        switch (interview.interview_type) {
          case StatusInterviewTypeSoal.INTERVIEW_TYPE_SOAL_ESSAY:
            await this.offboardingSubmissionInterviewEssayService.create({
              ...commonData,
            });
            break;

          case StatusInterviewTypeSoal.INTERVIEW_TYPE_SOAL_LIKERT_SCALE: {
            const offboardingInterview =
              this.OffboardingSubmissionInterviewRepository.create({
                ...commonData,
                offboarding_answer_id: interview.offboarding_answer_id,
              });
            const savedInterview =
              await this.OffboardingSubmissionInterviewRepository.save(
                offboardingInterview,
              );

            const likertDetails = Array.isArray(
              commonData.offboarding_submission_interview_detail,
            )
              ? commonData.offboarding_submission_interview_detail
              : [];

            await Promise.all(
              likertDetails.map(
                async (
                  likertScale: CreateOffboardingInterviewLikertScaleDto,
                ) => {
                  await this.OffboardingSubmissionInterviewDetailRepository.insert(
                    {
                      offboarding_submission_interview_id: savedInterview.id,
                      offboarding_question_likert_scale_id:
                        likertScale.offboarding_question_likert_scale_id,
                      offboarding_answer_likert_scale_id:
                        likertScale.offboarding_answer_likert_scale_id,
                      answer_of_question: likertScale.answer_of_question,
                    },
                  );
                },
              ),
            );
            break;
          }

          default:
            await this.OffboardingSubmissionInterviewService.create({
              ...commonData,
              offboarding_answer_id: interview.offboarding_answer_id,
            });
        }
      }),
    );
  }

  async saveSubmissionPhkSick(
    submissionPhkEmployee,
    file: OffboardingSubmissionPhkSickFile,
  ) {
    const checkSubmissionPhkSick =
      await this.SubmissionPhkSickRepository.findOne({
        where: {
          submission_phk_id: submissionPhkEmployee.id,
          short_nik: submissionPhkEmployee.short_nik,
        },
      });

    const uploadedFileUrl = file?.statement_sick_file
      ? await this.minioService.uploadFile(file.statement_sick_file)
      : checkSubmissionPhkSick?.statement_sick_file;

    const submissionPhkSick = this.SubmissionPhkSickRepository.create({
      submission_phk_id: submissionPhkEmployee.id,
      short_nik: submissionPhkEmployee.short_nik,
      is_deleted: false,
      id: checkSubmissionPhkSick?.id,
      statement_sick_file: uploadedFileUrl,
      offboarding_task_file: submissionPhkEmployee.offboarding_task_file,
    });

    return await this.SubmissionPhkSickRepository.save(submissionPhkSick);
  }

  async getOffboardingSubmissionInterviewByShortNik(
    { short_nik }: FindSubmissionPhkEmployeeDto,
    agata: AgataHeaders,
  ) {
    const getSubmissionPhkInterview =
      await this.SubmissionPhkEmployeeRepository.findOne({
        where: { short_nik: short_nik },
        relations: [
          'offboarding_submission_interview',
          'offboarding_submission_interview.offboarding_answer',
          'offboarding_submission_interview_essay',
          'offboarding_submission_interview_essay.offboarding_question',
          'offboarding_submission_interview.offboarding_submission_interview_detail',
        ],
      });

    if (!getSubmissionPhkInterview) {
      throw new ErrorException(
        responseMessage.NOT_FOUND,
        `Submission PHK with NIK ${short_nik} not found.`,
      );
    }

    const submissionPhkResignation =
      await this.SubmissionPhkResignationRepository.findOne({
        where: {
          submission_phk_id: getSubmissionPhkInterview.id,
          short_nik: getSubmissionPhkInterview.short_nik,
        },
      });

    const submissionPhkSick = await this.SubmissionPhkSickRepository.findOne({
      where: {
        submission_phk_id: getSubmissionPhkInterview.id,
        short_nik: getSubmissionPhkInterview.short_nik,
      },
    });

    const merged: any[] = [
      ...getSubmissionPhkInterview.offboarding_submission_interview,
      ...getSubmissionPhkInterview.offboarding_submission_interview_essay,
    ];

    const submissionPhkEmployee = {
      id: getSubmissionPhkInterview.id,
      short_nik: getSubmissionPhkInterview.short_nik,
      leader_nik: getSubmissionPhkInterview.leader_nik,
      indirect_leader_nik: getSubmissionPhkInterview.indirect_leader_nik,
      name: getSubmissionPhkInterview.name,
      job_grade_code: getSubmissionPhkInterview.job_grade_code,
      corporate_band_code: getSubmissionPhkInterview.corporate_band_code,
      start_date: getSubmissionPhkInterview.start_date,
      submission_phk_type_code:
        getSubmissionPhkInterview.submission_phk_type_code,
      submission_phk_type_name:
        getSubmissionPhkInterview.submission_phk_type_name,
      submission_phk_category_code:
        getSubmissionPhkInterview.submission_phk_category_code,
      submission_phk_category_name:
        getSubmissionPhkInterview.submission_phk_category_name,
      applicant: getSubmissionPhkInterview.applicant,
      submissionStatus: getSubmissionPhkInterview.submissionStatus,
      draft_status: getSubmissionPhkInterview.draft_status,
    };

    return {
      ...submissionPhkEmployee,
      offboarding_submission_interview: merged,
      submission_phk_resignation: submissionPhkResignation,
      submission_phk_sick: submissionPhkSick,
    };
  }

  async createSubmissionPhkRetirement(
    { short_nik }: FindSubmissionPhkEmployeeRetireDto,
    agata: AgataHeaders,
  ) {
    const employeeData = await this.getEmployeeByNik(short_nik, agata);

    const retirementDate = employeeData.retirement_date
      ? new Date(employeeData.retirement_date)
      : null;

    let isRetirementLessThan6Months = false;

    const now = new Date();

    if (retirementDate) {
      const sixMonthsFromNow = new Date(
        now.getFullYear(),
        now.getMonth() + 6,
        now.getDate(),
      );
      isRetirementLessThan6Months = retirementDate <= sixMonthsFromNow;
    }

    if (!isRetirementLessThan6Months) {
      throw new ErrorException(
        responseMessage.NOT_FOUND,
        `Employee with NIK ${short_nik} is not eligible for retirement submission within 6 months.`,
      );
    }

    let getSubmissionPhk;

    getSubmissionPhk = await this.SubmissionPhkEmployeeRepository.findOne({
      where: { short_nik: employeeData.short_nik },
    });

    if (!getSubmissionPhk) {
      let submissionData: {
        short_nik: string;
        leader_nik: string;
        indirect_leader_nik: string;
        name: string;
        job_grade_code: string;
        corporate_band_code: string;
        start_date: Date;
        submission_phk_type_code: string;
        submission_phk_type_name: string;
        submissionStatus: SubmissionPhkStatus;
        submission_phk_category_code?: PhkCategoryCodeEnum;
        submission_phk_category_name?: PhkCategoryNameEnum;
        applicant?: PengajuEnum;
        draft_status?: DraftStatus;
        id?: string;
      } = {
        short_nik: employeeData.short_nik,
        leader_nik: employeeData.leader_code,
        indirect_leader_nik: employeeData.indirect_leader_code,
        name: employeeData.name,
        job_grade_code: employeeData.job_grade_code,
        corporate_band_code: employeeData.corporate_band_code,
        start_date: now,
        submission_phk_type_code: PhkTypeCodeEnum.PHK_PENSIUN,
        submission_phk_type_name: PhkTypeNameEnum.PENSIUN,
        submissionStatus: SubmissionPhkStatus.TUGAS_OFFBOARDING,
        draft_status: DraftStatus.DRAFT,
      };

      submissionData = {
        ...submissionData,
        submission_phk_category_code: PhkCategoryCodeEnum.INVOLUNTARY,
        submission_phk_category_name: PhkCategoryNameEnum.INVOLUNTARY,
        applicant: PengajuEnum.MANDIRI,
      };

      const submissionPhk =
        this.SubmissionPhkEmployeeRepository.create(submissionData);

      getSubmissionPhk =
        await this.SubmissionPhkEmployeeRepository.save(submissionPhk);

      const submissionPhkRetire = this.SubmissionPhkRetireRepository.create({
        submission_phk_id: getSubmissionPhk.id,
        short_nik: getSubmissionPhk.short_nik,
      });
      await this.SubmissionPhkRetireRepository.save(submissionPhkRetire);
    }

    return {
      ...employeeData,
      submission_phk_retire: {
        ...getSubmissionPhk,
      },
    };
  }
}
