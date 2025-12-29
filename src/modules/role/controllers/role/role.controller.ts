import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateRoleDto } from '../../dto/create-role.dto';
import { UpdateRoleDto } from '../../dto/update-role.dto';
import { RoleService } from '../../services/role/role.service';

@ApiTags('Role')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'role',
})
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.roleService.create(createRoleDto);
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(@Query() { page, limit }: OptionalPaginationParamsDto) {
    return this.roleService.findAll(page, limit);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('id') id: string) {
    return this.roleService.findOne(id);
  }

  @Put()
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(@Query('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.roleService.update(id, updateRoleDto);
  }

  @Delete()
  @ResponseMessage(responseMessage.SUCCESS_DELETE)
  delete(@Query('id') id: string) {
    return this.roleService.remove(id);
  }
}
