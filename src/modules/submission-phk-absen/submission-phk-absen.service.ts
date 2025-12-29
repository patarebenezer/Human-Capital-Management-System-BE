import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate, Pagination } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';
import { eventNames, responseMessage } from 'src/shared/utils/constant';
import { ErrorException } from 'src/shared/utils/custom.exceptions';
import {
  PengajuEnum,
  PhkCategoryCodeEnum,
  PhkCategoryNameEnum,
  PhkTypeCodeEnum,
  PhkTypeNameEnum,
  SubmissionPhkAbsenStageEnum,
  SubmissionPhkAbsenStatusEnum,
  SubmissionPhkStatus,
} from 'src/shared/utils/enum';
import { ILike, IsNull, Like, Not, Raw, Repository } from 'typeorm';
import { ApprovalSubmissionPhkService } from '../approval-submission-phk/approval-submission-phk.service';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { SubmissionPhkSendApprovalIndirectLeaderEvent } from '../submission-phk/event/submission-phk-send-approval-parent-leader.event';
import { SubmissionPhkService } from '../submission-phk/submission-phk.service';
import { CreateSubmissionPhkAbsenDto } from './dto/create-submission-phk-absen.dto';
import { FindCallLetterAbsenDto } from './dto/find-call-letter-absen.dto';
import { FindSubmissionPhkAbsenDto } from './dto/find-submission-phk-absen.dto';
import { UpdateSubmissionPhkAbsenStatusDto } from './dto/update-submission-phk-absen-status.dto';
import { SubmissionPhkAbsen } from './entities/submission-phk-absen.entity';
import { SubmissionPhkAbsenApprovalEvent } from './event/submission-phk-absen-approval.event.dto';
import { SubmissionPhkAbsenSendEvent } from './event/submission-phk-absen-send.event.dto';

@Injectable()
export class SubmissionPhkAbsenService {
  constructor(
    @InjectRepository(SubmissionPhkAbsen)
    private readonly submissionPhkAbsenRepository: Repository<SubmissionPhkAbsen>,
    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
    @Inject(forwardRef(() => SubmissionPhkService))
    private readonly submissionPhkService: SubmissionPhkService,
    private readonly hcEmployeeService: HcEmployeeService,
    private readonly eventEmitter: EventEmitter2,
    private readonly approvalSubmissionPhkService: ApprovalSubmissionPhkService,
  ) {}

  async create(dto: CreateSubmissionPhkAbsenDto): Promise<SubmissionPhkAbsen> {
    const submissionPhkAbsen = this.submissionPhkAbsenRepository.create(dto);
    submissionPhkAbsen.deletedAt = null;
    const insertedData = await this.submissionPhkAbsenRepository
      .createQueryBuilder()
      .insert()
      .into(SubmissionPhkAbsen)
      .values(submissionPhkAbsen)
      .orUpdate(
        [
          'call_stage',
          'call_status',
          'absent_count',
          'absent_count_stage_1',
          'absent_count_stage_2',
          'absent_count_phk_submission',
          'stage_1_file_url',
          'stage_2_file_url',
          'phk_file_url',
          'deleted_at',
        ],
        ['short_nik'],
        { skipUpdateIfNoValuesChanged: true },
      )
      .execute();
    return { ...submissionPhkAbsen, id: insertedData.identifiers[0].id };
  }

  async sendSubmissionPhkAbsenToEmployee(
    id: string,
    file: Express.Multer.File,
    agata: AgataHeaders,
  ) {
    const submissionPhkAbsen = await this.submissionPhkAbsenRepository.findOne({
      where: { id, leaderShortNik: agata.userId },
    });

    if (!submissionPhkAbsen) {
      throw new NotFoundException('Call letter not found');
    }

    if (
      [
        SubmissionPhkAbsenStatusEnum.STAGE_1_SUBMITTED,
        SubmissionPhkAbsenStatusEnum.STAGE_1_SUBMITTED,
        SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_SUBMITTED,
      ].includes(submissionPhkAbsen.callStatus)
    ) {
      throw new BadRequestException(
        'Call letter has already been sent to the employee',
      );
    }

    if (
      submissionPhkAbsen.callStatus ==
      SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_REJECTED
    ) {
      throw new BadRequestException('Call letter has already been rejected');
    }

    if (
      submissionPhkAbsen.callStatus ==
      SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_WAITING_APPROVAL
    ) {
      throw new BadRequestException('Call letter needs to be approved');
    }

    const statusUpdated = {
      [SubmissionPhkAbsenStatusEnum.STAGE_1_PENDING]:
        SubmissionPhkAbsenStatusEnum.STAGE_1_SUBMITTED,
      [SubmissionPhkAbsenStatusEnum.STAGE_2_PENDING]:
        SubmissionPhkAbsenStatusEnum.STAGE_2_SUBMITTED,
      [SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_PENDING]:
        SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_WAITING_APPROVAL,
    };

    const fileUrl = {
      [SubmissionPhkAbsenStatusEnum.STAGE_1_PENDING]: 'stage1FileUrl',
      [SubmissionPhkAbsenStatusEnum.STAGE_2_PENDING]: 'stage2FileUrl',
      [SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_PENDING]: 'phkFileUrl',
    };

    const dto = new UpdateSubmissionPhkAbsenStatusDto();

    switch (submissionPhkAbsen.callStage) {
      case SubmissionPhkAbsenStageEnum.STAGE_1:
        dto.absentCountStage1 = submissionPhkAbsen.absentCount;
        dto.stage1LetterDateReleased = new Date();
        break;
      case SubmissionPhkAbsenStageEnum.STAGE_2:
        dto.absentCountStage2 = submissionPhkAbsen.absentCount;
        dto.stage2LetterDateReleased = new Date();
        break;
      case SubmissionPhkAbsenStageEnum.PENGAJUAN_SURAT_PHK:
        dto.absentCountPhkSubmission = submissionPhkAbsen.absentCount;
        dto.phkLetterDateReleased = new Date();
        break;
    }

    let uploadedFileUrl: string;
    uploadedFileUrl = await this.minioService.uploadFile(file);

    dto[fileUrl[submissionPhkAbsen.callStatus]] = uploadedFileUrl;
    dto.callStatus = statusUpdated[submissionPhkAbsen.callStatus];

    const updatedSubmissionPhkAbsen = await this.updateStatus(id, dto, agata);

    if (
      dto.callStatus ==
      SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_WAITING_APPROVAL
    ) {
      const submissionPhk = await this.submissionPhkService.create(
        {
          short_nik: submissionPhkAbsen.shortNik,
          start_date: new Date(),
          applicant: PengajuEnum.LEADER,
          name: submissionPhkAbsen.name,
          is_deleted: false,
          submission_phk_type_code: PhkTypeCodeEnum.PHK_MANGKIR,
          submission_phk_type_name: PhkTypeNameEnum.MANGKIR,
          submission_phk_category_code: PhkCategoryCodeEnum.INVOLUNTARY,
          submission_phk_category_name: PhkCategoryNameEnum.INVOLUNTARY,
          submissionStatus: SubmissionPhkStatus.MENUNGGU_APPROVAL_ATASAN,
        },
        agata,
      );

      await this.submissionPhkAbsenRepository.update(submissionPhkAbsen.id, {
        submissionPhkId: submissionPhk.id,
      });

      const indirectLeader = await this.hcEmployeeService.getEmployeeByNik(
        submissionPhk.indirect_leader_nik,
        agata,
      );

      await this.approvalSubmissionPhkService.create({
        submissionPhkId: submissionPhk.id,
        positionCode: indirectLeader.position_code,
        shortNik: indirectLeader.short_nik,
      });

      this.eventEmitter.emit(
        eventNames.submissionPhkSendApprovalParentLeader,
        new SubmissionPhkSendApprovalIndirectLeaderEvent(
          submissionPhk,
          indirectLeader,
        ),
      );
    }

    this.eventEmitter.emit(
      eventNames.submissionPhkAbsenSend,
      new SubmissionPhkAbsenSendEvent(updatedSubmissionPhkAbsen, file),
    );

    return updatedSubmissionPhkAbsen;
  }

  async updateStatus(
    id: string,
    dto: UpdateSubmissionPhkAbsenStatusDto,
    agata?: AgataHeaders,
  ) {
    const where: any = {
      id,
    };

    if (agata) {
      where.leaderShortNik = agata.userId;
    }

    const submissionPhkAbsen = await this.submissionPhkAbsenRepository.findOne({
      where,
    });
    if (!submissionPhkAbsen) {
      throw new NotFoundException('Call letter not found');
    }

    const newSubmissionPhkAbsen = {
      ...submissionPhkAbsen,
      ...dto,
    };
    return await this.submissionPhkAbsenRepository.save(newSubmissionPhkAbsen);
  }

  async findAll(
    query: FindSubmissionPhkAbsenDto,
    agata: AgataHeaders,
  ): Promise<Pagination<SubmissionPhkAbsen>> {
    const filter: any = {
      leaderShortNik: agata.userId,
    };

    if (query.short_nik) {
      filter.shortNik = ILike(`%${query.short_nik}%`);
    }

    if (query.name) {
      filter.name = Like(`%${query.name}%`);
    }

    if (query.callStage) {
      filter.callStage = query.callStage;
    }

    if (query.callStatus) {
      filter.callStatus = Raw(
        () => `call_status::text ILike '%${query.callStatus}%'`,
      );
    }

    return await paginate(
      this.submissionPhkAbsenRepository,
      { page: query.page, limit: query.limit },
      {
        where: filter,
      },
    );
  }

  async findOne(id: string, agata: AgataHeaders): Promise<SubmissionPhkAbsen> {
    const submissionPhkAbsen = await this.submissionPhkAbsenRepository.findOne({
      where: { id, leaderShortNik: agata.userId },
    });
    if (!submissionPhkAbsen) {
      throw new NotFoundException('Call letter not found');
    }
    return submissionPhkAbsen;
  }

  async findOneByShortNik(shortNik: string): Promise<SubmissionPhkAbsen> {
    const submission = await this.submissionPhkAbsenRepository.findOne({
      where: { shortNik },
    });

    return submission;
  }

  async remove(id: string, agata: AgataHeaders): Promise<void> {
    const submissionPhkAbsen = await this.submissionPhkAbsenRepository.findOne({
      where: { id, leaderShortNik: agata.userId },
    });
    if (!submissionPhkAbsen) {
      throw new NotFoundException('Call letter not found');
    }
    await this.submissionPhkAbsenRepository.delete(id);
  }

  async updateBySubmissionPhkId(
    submissionPhkId: string,
    data: Record<string, any>,
  ) {
    const submissionPhkAbsen =
      await this.submissionPhkAbsenRepository.findOneBy({
        submissionPhkId: submissionPhkId,
      });

    if (!submissionPhkAbsen) {
      throw new NotFoundException(`Submission PHK Absen not found`);
    }

    await this.submissionPhkAbsenRepository.save({
      id: submissionPhkAbsen.id,
      ...data,
    });

    return {
      ...submissionPhkAbsen,
      ...data,
    };
  }

  @OnEvent(eventNames.submissionPhkAbsenApproval)
  async updateSubmissionPhkAbsenApproval(
    payload: SubmissionPhkAbsenApprovalEvent,
  ) {
    const { submissionPhk, isApproved } = payload;
    const submissionPhkAbsen =
      await this.submissionPhkAbsenRepository.findOneBy({
        shortNik: submissionPhk.short_nik,
      });

    if (!submissionPhkAbsen) {
      throw new NotFoundException('Call letter not found');
    }

    if (
      submissionPhkAbsen.callStage !==
      SubmissionPhkAbsenStageEnum.PENGAJUAN_SURAT_PHK
    ) {
      throw new BadRequestException(
        'Call letter is not in PHK submission stage',
      );
    }

    if (
      submissionPhkAbsen.callStatus !==
      SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_WAITING_APPROVAL
    ) {
      throw new BadRequestException('Call letter has already been approved');
    }

    if (!isApproved) {
      await this.submissionPhkAbsenRepository.update(submissionPhkAbsen.id, {
        callStatus: SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_REJECTED,
      });
    } else {
      await this.submissionPhkAbsenRepository.update(submissionPhkAbsen.id, {
        callStatus: SubmissionPhkAbsenStatusEnum.PENGAJUAN_SURAT_PHK_SUBMITTED,
        submissionPhkId: submissionPhk.id,
      });
    }
  }

  async findCallLatterAbsen(
    params: FindCallLetterAbsenDto,
  ): Promise<SubmissionPhkAbsen[]> {
    let callLatter1 = await this.submissionPhkAbsenRepository.findOne({
      where: {
        shortNik: params.short_nik,
        stage1FileUrl: Not(IsNull()),
      },
      select: [
        'shortNik',
        'submissionPhkId',
        'leaderShortNik',
        'name',
        'email',
        'absentCount',
        'absentCountStage1',
        'stage1FileUrl',
        'absentCountPhkSubmission',
        'callStatus',
        'stage1LetterDateRelease',
      ],
    });

    if (callLatter1?.stage1FileUrl) {
      callLatter1.callStage = SubmissionPhkAbsenStageEnum.STAGE_1;
    } else {
      callLatter1 = null;
    }

    let callLatter2 = await this.submissionPhkAbsenRepository.findOne({
      where: {
        shortNik: params.short_nik,
        stage2FileUrl: Not(IsNull()),
      },
      select: [
        'shortNik',
        'submissionPhkId',
        'leaderShortNik',
        'name',
        'email',
        'absentCount',
        'absentCountStage2',
        'stage2FileUrl',
        'absentCountPhkSubmission',
        'callStatus',
        'stage2LetterDateRelease',
      ],
    });

    if (callLatter2?.stage2FileUrl) {
      callLatter2.callStage = SubmissionPhkAbsenStageEnum.STAGE_2;
    } else {
      callLatter2 = null;
    }

    if (!callLatter1 && !callLatter2) {
      throw new ErrorException(
        responseMessage.NOT_FOUND,
        `Call letter Absen not exists.`,
      );
    }

    const rows = [callLatter1, callLatter2].filter(Boolean).map((item) => ({
      ...item,
      absentCountStage: item.absentCountStage1
        ? item.absentCountStage1
        : item.absentCountStage2,
      file: item.stage1FileUrl ? item.stage1FileUrl : item.stage2FileUrl,
      date: item.stage1LetterDateRelease
        ? item.stage1LetterDateRelease
        : item.stage2LetterDateRelease,
    }));

    return rows;
  }
}
