import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateJobRoleDto } from '../../dto/create-job-role.dto';
import { UpdateJobRoleDto } from '../../dto/update-job-role.dto';
import { JobRoleService } from '../../services/job-role/job-role.service';

@ApiTags('Job Role')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'job-role',
})
export class JobRoleController {
  constructor(private readonly jobRoleService: JobRoleService) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(@Body() createJobRoleDto: CreateJobRoleDto) {
    return this.jobRoleService.create(createJobRoleDto);
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(@Query() { page, limit, search }: OptionalPaginationParamsDto) {
    return this.jobRoleService.findAll(page, limit, search);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('id') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }

    return this.jobRoleService.findOne(id);
  }

  @Put()
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(@Query('id') id: string, @Body() updateJobRoleDto: UpdateJobRoleDto) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.jobRoleService.update(id, updateJobRoleDto);
  }

  @Delete()
  @ResponseMessage(responseMessage.SUCCESS_DELETE)
  delete(@Query('id') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.jobRoleService.remove(id);
  }
}
