import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PhkTypeCodeEnum } from 'src/shared/utils/enum';
import { Repository } from 'typeorm';
import { ConfigApprovalLetterPhk } from './entities/config-approval-letter-phk.entity';

@Injectable()
export class ConfigApprovalLetterPhkService {
  constructor(
    @InjectRepository(ConfigApprovalLetterPhk)
    private readonly configApprovalLetterPhkRepository: Repository<ConfigApprovalLetterPhk>,
  ) {}

  async find(
    options: Partial<{
      corporateBandCode: string;
      submissionPhkTypeCode: PhkTypeCodeEnum;
      positionCode?: string;
      sequenceApprovalNumber: number;
    }>,
  ): Promise<ConfigApprovalLetterPhk[]> {
    const filter: any = {};

    if (options.corporateBandCode) {
      filter.corporateBandCode = options.corporateBandCode;
    }

    if (options.submissionPhkTypeCode) {
      filter.submissionPhkTypeCode = options.submissionPhkTypeCode;
    }

    if (options.sequenceApprovalNumber) {
      filter.sequenceApprovalNumber = options.sequenceApprovalNumber;
    }

    if (options.positionCode) {
      filter.positionCode = options.positionCode;
    }

    return this.configApprovalLetterPhkRepository.find({
      where: filter,
    });
  }
}
