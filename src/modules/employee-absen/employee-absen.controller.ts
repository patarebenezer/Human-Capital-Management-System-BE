import { Body, Controller, ParseArrayPipe, Post } from '@nestjs/common';
import { ApiBasicAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateEmployeeAbsenDto } from './dto/create-employee-absen.dto';
import { EmployeeAbsenService } from './employee-absen.service';

@ApiTags('Employee Absen')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'employee-absen',
})
export class EmployeeAbsenController {
  constructor(private readonly employeeAbsenService: EmployeeAbsenService) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiBody({ type: [CreateEmployeeAbsenDto] })
  async create(
    @Agata() agata: AgataHeaders,
    @Body(new ParseArrayPipe({ items: CreateEmployeeAbsenDto }))
    createEmployeeAbsenDtos: CreateEmployeeAbsenDto[],
  ) {
    const employeeAbsen = await this.employeeAbsenService.createBulk(
      createEmployeeAbsenDtos,
    );
    return employeeAbsen;
  }
}
