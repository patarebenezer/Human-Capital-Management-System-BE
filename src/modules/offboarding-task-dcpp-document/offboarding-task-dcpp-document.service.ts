import { Inject, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CacheService } from 'src/shared/services/cache/cache.service';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { ErrorException } from 'src/shared/utils/custom.exceptions';
import { Repository } from 'typeorm';
import { SubmissionPhk } from '../submission-phk/entities/submission-phk.entity';
import { CreateOffboardingTaskDcppDocumentDto } from './dto/create-offboarding-task-dcpp-document.dto';
import { OffboardingTaskDcppDocument } from './entities/offboarding-task-dcpp-document.entity';
import { OffboardingTaskDcppDocumentType } from './type/offboarding-task-dcpp-document.type';

export class OffboardingTaskDcppDocumentService {
  constructor(
    @InjectRepository(OffboardingTaskDcppDocument)
    private readonly OffboardingTaskDcppDocumentRepository: Repository<OffboardingTaskDcppDocument>,
    @InjectRepository(SubmissionPhk)
    private readonly SubmissionPhkRepository: Repository<SubmissionPhk>,
    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
    private readonly cacheService: CacheService,
  ) {}
  async create(
    files: OffboardingTaskDcppDocumentType,
    dto: CreateOffboardingTaskDcppDocumentDto,
  ) {
    const requiredFields = [
      'sk_employee_candidate',
      'ktp',
      'taspen_participant_document',
      'child_birth_document',
      'personal_bank_document',
      'sk_position',
      'family_card_document',
      'marriage_document',
      'profile_image',
    ] as const;

    const uploadedUrls: Partial<
      Record<(typeof requiredFields)[number], string>
    > = {};

    for (const field of requiredFields) {
      uploadedUrls[field] = await this.processField(files, dto, field);
    }

    const existing = await this.OffboardingTaskDcppDocumentRepository.findOneBy(
      {
        submission_phk_id: dto.submission_phk_id,
      },
    );
    dto.status = this.normalizeStatus(dto.status, dto.draft_status);
    const id = existing ? existing.id : dto.id;

    const task = this.OffboardingTaskDcppDocumentRepository.create({
      ...dto,
      ...uploadedUrls,
      id,
      submission_phk_id: dto.submission_phk_id,
    });

    try {
      return await this.OffboardingTaskDcppDocumentRepository.save(task);
    } catch (err) {
      throw new ErrorException(
        responseMessage.BAD_REQUEST,
        `Failed to save record: ${(err as Error).message}`,
      );
    }
  }

  // ✔️ Pisahkan logika field upload/URL
  private async processField(
    files: OffboardingTaskDcppDocumentType,
    dto: CreateOffboardingTaskDcppDocumentDto,
    field: any,
  ): Promise<string> {
    const raw = (files as any)[field];
    if (Array.isArray(raw) && raw[0]?.buffer) {
      try {
        return await this.minioService.uploadFile(raw[0]);
      } catch (err) {
        throw new ErrorException(
          responseMessage.BAD_REQUEST,
          `Failed to upload "${field}": ${err.message || err}`,
        );
      }
    }

    const oldUrl = (dto as any)[field];
    if (typeof oldUrl === 'string' && oldUrl.trim()) {
      return oldUrl;
    }

    throw new ErrorException(
      responseMessage.BAD_REQUEST,
      `Field "${field}" is required: provide either a new file or existing URL.`,
    );
  }

  // 🔄 Normalize status logic
  private normalizeStatus(
    status: string | undefined,
    draft: string | undefined,
  ): string | null {
    if (draft === 'DRAFT') return null;
    return !status || status === 'REJECTED' ? 'PENDING' : status;
  }

  async getDcppByShortNik(submission_phk_id: string) {
    const submissionPhk = await this.SubmissionPhkRepository.findOne({
      where: { id: submission_phk_id },
    });

    const dcppDocument =
      await this.OffboardingTaskDcppDocumentRepository.findOne({
        where: { submission_phk_id },
      });

    if (!submissionPhk) {
      throw new NotFoundException(
        `Submission PHK with id ${submission_phk_id} not found`,
      );
    }
    return {
      ...submissionPhk,
      offboarding_task_dcpp_document: dcppDocument,
    };
  }

  async findOne(id: string) {
    const data = await this.OffboardingTaskDcppDocumentRepository.findOneBy({
      id,
    });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }

  async updateStatus(id: string, isApproved: boolean, comment: string) {
    const offboardingTaskDcppDocument =
      await this.OffboardingTaskDcppDocumentRepository.findOneBy({ id });
    if (!offboardingTaskDcppDocument) {
      throw new NotFoundException(
        `Offboarding Task DCPP with id ${id} not found`,
      );
    }
    offboardingTaskDcppDocument.status = isApproved ? 'APPROVED' : 'REJECTED'; // Need confirmation
    offboardingTaskDcppDocument.comment = comment;
    await this.OffboardingTaskDcppDocumentRepository.save(
      offboardingTaskDcppDocument,
    );
  }

  async getProgressByPhk(submission_phk_id: string) {
    let result = false;
    const data = await this.OffboardingTaskDcppDocumentRepository.findOne({
      where: { submission_phk_id },
    });

    result = data?.status === 'APPROVED';

    return result;
  }
}
