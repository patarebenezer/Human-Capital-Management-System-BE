import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateOffboardingClaimsDto } from './dto/create-offboarding-claims.dto';
import { OffboardingClaims } from './entities/offboarding-claims.entity';

@Injectable()
export class OffboardingClaimsService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @InjectRepository(OffboardingClaims)
    private readonly offboardingClaimsRepo: Repository<OffboardingClaims>,
  ) {}

  private async generateTgrCode(): Promise<string> {
    const result = await this.dataSource.query(`
      SELECT nextval('tgr_code_seq') as number
    `);

    const number = result[0].number;
    const code = `TGR${number.toString().padStart(3, '0')}`;
    return code;
  }

  async create(
    createDto: CreateOffboardingClaimsDto,
  ): Promise<OffboardingClaims> {
    try {
      const paymentNumber = await this.generateTgrCode();
      const offboardingClaims = this.offboardingClaimsRepo.create(createDto);

      offboardingClaims.payment_number = paymentNumber;

      return this.offboardingClaimsRepo.save(offboardingClaims);
    } catch (error) {
      console.error('Error:', error.message);
      throw error;
    }
  }

  async getOffboardingClaims(nik: string): Promise<OffboardingClaims[]> {
    try {
      const data = await this.offboardingClaimsRepo.find({
        where: { short_nik: nik },
      });

      return data || [];
    } catch (error) {
      console.error('Error:', error.message);
      throw error;
    }
  }
}
