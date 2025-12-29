import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEmployeeCoupleDto } from './dto/create-employee-couple.dto';
import { EmployeeCouple } from './entities/employee-couple.entity';

export class EmployeeCoupleService {
  constructor(
    @InjectRepository(EmployeeCouple)
    private readonly submissionPhkRepository: Repository<EmployeeCouple>,
  ) {}

  async create(dto: CreateEmployeeCoupleDto): Promise<EmployeeCouple> {
    const submissionPhkDie = this.submissionPhkRepository.create(dto);
    return await this.submissionPhkRepository.save(submissionPhkDie);
  }

  async findByNik(nik: string): Promise<EmployeeCouple | null> {
    return this.submissionPhkRepository.findOne({
      where: { shortNik: nik },
    });
  }

  async updateByShortNik(shortNik: string, couple: any) {
    await this.submissionPhkRepository.delete({ shortNik: shortNik });
    return await this.create(couple);
  }
}
