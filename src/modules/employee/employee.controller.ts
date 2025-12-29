import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBasicAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { EmployeeService } from './employee.service';
import { Employee } from './entities/employee.entity';

@ApiTags('Employee')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'employee',
})
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  // ==========================================
  // ✅ Existing Endpoint
  // ==========================================
  @ApiResponse({
    status: 200,
    type: Employee,
  })
  @Get(':nik')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployeeByNik(
    @Param('nik') nik: string,
    @Agata() agata: AgataHeaders,
  ): Promise<Employee | null> {
    return this.employeeService.findByNik(nik, agata);
  }

  @ApiResponse({
    status: 201,
    type: Employee,
  })
  @Post('create')
  @ResponseMessage(responseMessage.SUCCESS)
  async createEmployee(
    @Body() createEmployeeDto: CreateEmployeeDto,
  ): Promise<Employee> {
    return this.employeeService.create(createEmployeeDto);
  }
}
