import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CreateEmployeeAbsenDto } from './dto/create-employee-absen.dto';
import { EmployeeAbsen } from './entities/employee-absen.entity';

export class EmployeeAbsenService {
  constructor(
    @InjectRepository(EmployeeAbsen)
    private readonly employeeAbsenRepository: Repository<EmployeeAbsen>,
  ) {}

  async create(
    createEmployeeAbsenDto: CreateEmployeeAbsenDto,
  ): Promise<EmployeeAbsen> {
    const employeeAbsen = this.employeeAbsenRepository.create(
      createEmployeeAbsenDto,
    );
    return this.employeeAbsenRepository.save(employeeAbsen);
  }

  async createBulk(
    createEmployeeAbsenDtos: CreateEmployeeAbsenDto[],
  ): Promise<EmployeeAbsen[]> {
    const employeeAbsenList = this.employeeAbsenRepository.create(
      createEmployeeAbsenDtos,
    );
    return this.employeeAbsenRepository.save(employeeAbsenList);
  }

  async findOne(shortNik: string): Promise<EmployeeAbsen> {
    return this.employeeAbsenRepository.findOne({ where: { shortNik } });
  }

  async findAll(
    options: Partial<{ isSync: boolean }>,
  ): Promise<EmployeeAbsen[]> {
    const where: any = {};
    if (options.isSync !== undefined) {
      where.isSync = options.isSync;
    }
    return this.employeeAbsenRepository.find({ where });
  }

  async updateAllIsSync(ids: string[], isSync: boolean): Promise<void> {
    await this.employeeAbsenRepository.update({ id: In(ids) }, { isSync });
  }
}
