import { HttpService } from '@nestjs/axios';
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { HcEmployeeDetailDto } from '../hc-employee/dto/detail-hc-employee';
import { HcEmployeeService } from '../hc-employee/hc-employee.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { Employee } from './entities/employee.entity';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    @Inject(forwardRef(() => HcEmployeeService))
    private readonly hcEmployeeService: HcEmployeeService,
    private readonly httpService: HttpService, // tambahkan ini untuk akses endpoint external
  ) {}

  async create(dto: CreateEmployeeDto): Promise<Employee> {
    let newEmployee = await this.employeeRepository.findOne({
      where: { short_nik: dto.short_nik },
    });

    if (!newEmployee) {
      newEmployee = this.employeeRepository.create(dto);
    } else {
      newEmployee = { ...newEmployee, ...dto };
    }

    return this.employeeRepository.save(newEmployee);
  }

  async findByIds(ids: string[]): Promise<Employee[]> {
    return await this.employeeRepository.find({
      where: { id: In(ids) },
    });
  }

  async findById(id: string): Promise<Employee> {
    return this.employeeRepository.findOne({ where: { id } });
  }

  async findByNik(nik: string, agata?: AgataHeaders): Promise<Employee | null> {
    const hcEmployee = await this.hcEmployeeService.getEmployeeByNik(
      nik,
      agata,
    );
    const hcEmployeeDetail =
      await this.hcEmployeeService.getEmployeeByCurrentOrganization(nik, agata);

    if (!hcEmployee || Object.keys(hcEmployee).length === 0) {
      return null;
    }

    const employee = HcEmployeeDetailDto.mapToCreateEmployeeDto({
      ...hcEmployee,
      payroll_area_code: hcEmployeeDetail.payroll_area_code,
      payroll_area_name: hcEmployeeDetail.payroll_area_name,
    });

    return await this.create(employee);
  }

  async findByNiks(niks: string[], agata?: AgataHeaders): Promise<Employee[]> {
    const results = await Promise.all(
      niks.map((nik) => this.findByNik(nik, agata)),
    );
    return results.filter((employee) => employee !== null);
  }

  async findOneBy(where: FindOptionsWhere<Employee>): Promise<Employee> {
    return this.employeeRepository.findOne({ where });
  }

  async find(where: FindOptionsWhere<Employee>): Promise<Employee[]> {
    return this.employeeRepository.find({ where });
  }

  async findIntern(nik: string): Promise<Employee | null> {
    const result = await this.employeeRepository.findOne({
      where: { short_nik: nik },
    });
    if (!result) {
      return null;
    }
    return result;
  }

  async findEmployeeByLhppIds(lhppIds: string[]): Promise<Employee[]> {
    const employees = await this.employeeRepository.find({
      where: { lhpps: { id: In(lhppIds) } },
      relations: ['lhpps'],
    });
    if (employees.length === 0) return [];
    return employees;
  }

  async findLeaderEmailByNik(
    nik: string,
    agata?: AgataHeaders,
  ): Promise<any | null> {
    const hcEmployee = await this.hcEmployeeService.getEmployeeByNik(
      nik,
      agata,
    );

    return await this.create(hcEmployee);
  }
}
