import { Body, Controller, Post, Query } from '@nestjs/common';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import {
  FilterHcEmployeeDto,
  FilterHcEmployeeOrganizationChildrenDto,
  FilterHcEmployeeOrganizationDto,
  FilterHcEmployeeParametersDto,
  FilterListAllHcEmployeeDto,
} from './dto/filter-hc-employee';
import { HcEmployeeDto } from './dto/hc-employee';
import { HcEmployeeChildDto } from './dto/hc-employee-child';
import { HcEmployeeCoupleDto } from './dto/hc-employee-couple';
import { HcEmployeeDetailDto } from './dto/hc-employee-detail.dto';
import { HcEmployeeNikDto } from './dto/hc-employee-nik.dto';
import { HcEmployeeOrganizationDto } from './dto/hc-employee-organization.dto';
import { HcEmployeeParentDto } from './dto/hc-employee-parent';
import { HcEmployeeService } from './hc-employee.service';
import { HcEmployeeDetailPresenter } from './presenter/hc-employee-detail.presenter';

@ApiTags('HC Employee')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'hc-employee',
})
export class HcEmployeeController {
  constructor(private readonly hcEmployeeService: HcEmployeeService) {}

  @Post('employee')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployee(
    @Query() filter: FilterHcEmployeeDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeDto[]> {
    return this.hcEmployeeService.getAllEmployee(filter, agata);
  }

  @Post('employee/list/all')
  @ResponseMessage(responseMessage.SUCCESS)
  async getListAllEmployee(
    @Query() filter: FilterListAllHcEmployeeDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeDto[]> {
    return this.hcEmployeeService.getListAllEmployee(filter, agata);
  }

  @Post('employee/couple')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployeeCoupleByNik(
    @Body() dto: HcEmployeeNikDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeCoupleDto[]> {
    return this.hcEmployeeService.getEmployeeCouple(dto.nik, agata);
  }

  @Post('employee/child')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployeeChildByNik(
    @Body() dto: HcEmployeeNikDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeChildDto[]> {
    return this.hcEmployeeService.getEmployeeChild(dto.nik, agata);
  }

  @Post('employee/parent')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployeeParentByNik(
    @Body() dto: HcEmployeeNikDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeParentDto[]> {
    return this.hcEmployeeService.getEmployeeParent(dto.nik, agata);
  }

  @Post('employee/nik')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployeeByNik(
    @Body() dto: HcEmployeeNikDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeDetailPresenter> {
    return HcEmployeeDetailPresenter.mapToHcEmployeeDetailPresenter(
      await this.hcEmployeeService.getEmployeeByNik(dto.nik, agata),
    );
  }

  @Post('employee/detail/current-organization')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployeeDetail(
    @Body() dto: HcEmployeeDetailDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeDetailDto> {
    return this.hcEmployeeService.getEmployeeByCurrentOrganization(
      dto.short_nik,
      agata,
    );
  }

  @Post('employee/list/parameters')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployeeByParameters(
    @Body() dto: FilterHcEmployeeParametersDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeDetailDto[]> {
    return this.hcEmployeeService.getEmployeeListParameters(dto, agata);
  }

  @Post('employee/list/organization')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployeeByOrganization(
    @Body() dto: FilterHcEmployeeOrganizationDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeOrganizationDto[]> {
    return this.hcEmployeeService.getEmployeeByOrganization(dto, agata);
  }

  @Post('employee/list/organization/children')
  @ResponseMessage(responseMessage.SUCCESS)
  async getEmployeeByOrganizationChildren(
    @Body() dto: FilterHcEmployeeOrganizationChildrenDto,
    @Agata() agata: AgataHeaders,
  ): Promise<HcEmployeeOrganizationDto[]> {
    return this.hcEmployeeService.getEmployeeByOrganizationChildren(dto, agata);
  }
}
