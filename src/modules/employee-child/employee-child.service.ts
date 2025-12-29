import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEmployeeChildDto } from './dto/create-employee-child.dto';
import { EmployeeChild } from './entities/employee-child.entity';

export class EmployeeChildService {
  constructor(
    @InjectRepository(EmployeeChild)
    private readonly submissionPhkRepository: Repository<EmployeeChild>,
  ) {}

  async createBulk(dto: CreateEmployeeChildDto[]): Promise<EmployeeChild[]> {
    const employeeChilds = this.submissionPhkRepository.create(dto);
    return await this.submissionPhkRepository.save(employeeChilds);
  }

  async findByNik(nik: string): Promise<EmployeeChild[] | null> {
    return this.submissionPhkRepository.find({
      where: { shortNik: nik },
    });
  }

  async updateBulkByShortNik(shortNik: string, children: any[]) {
    await this.submissionPhkRepository.delete({ shortNik: shortNik });
    return await this.createBulk(children);
  }
}
