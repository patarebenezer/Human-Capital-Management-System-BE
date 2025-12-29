import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { Repository } from 'typeorm';
import { ApprovalSubmissionPhkService } from '../approval-submission-phk/approval-submission-phk.service';
import { CreateSubmissionPhkResignationDto } from './dto/create-submission-phk-resignation.dto';
import { SubmissionPhkResignation } from './entities/submission-phk-resignation.entity';

@Injectable()
export class SubmissionPhkResignationService {
  constructor(
    @InjectRepository(SubmissionPhkResignation)
    private readonly SubmissionPhkRepository: Repository<SubmissionPhkResignation>,
    private readonly approvalSubmissionPhkService: ApprovalSubmissionPhkService,
  ) {}

  async create(
    createSubmissionPhkResignationDto: CreateSubmissionPhkResignationDto,
    agata: AgataHeaders,
  ) {
    const existingSubmissionPhkResignation =
      await this.SubmissionPhkRepository.findOne({
        where: {
          short_nik: createSubmissionPhkResignationDto.short_nik,
        },
      });

    if (existingSubmissionPhkResignation) {
      await this.SubmissionPhkRepository.update(
        existingSubmissionPhkResignation.id,
        createSubmissionPhkResignationDto,
      );

      // reset approval
      await this.approvalSubmissionPhkService.resetApprovalFlow(
        existingSubmissionPhkResignation.id,
      );
      return await this.SubmissionPhkRepository.findOneBy({
        id: existingSubmissionPhkResignation.id,
      });
    }

    const submissionPhkResignation = this.SubmissionPhkRepository.create(
      createSubmissionPhkResignationDto,
    );
    return await this.SubmissionPhkRepository.save(submissionPhkResignation);
  }

  async findAll(short_nik: string, page: number, limit: number) {
    const filter: any = {};

    if (short_nik) {
      filter.short_nik = short_nik;
    }

    return await paginate(
      this.SubmissionPhkRepository,
      { page, limit },
      {
        where: filter,
        order: { short_nik: 'asc' },
      },
    );
  }

  async findOne(id: string) {
    const data = await this.SubmissionPhkRepository.findOneBy({ id });

    if (!data) {
      throw new NotFoundException(`data Not Found with uuid ${id}`);
    }

    return data;
  }
}
