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
import { ApiBasicAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateMenuDto } from '../../dto/create-menu.dto';
import { QueryParamsDto } from '../../dto/query-params.dto';
import { UpdateBulkRoleAccessDto } from '../../dto/update-bulk-role-access.dto';
import { UpdateMenuDto } from '../../dto/update-menu.dto';
import { RoleAccessService } from '../../services/role-access/role-access.service';

@ApiTags('Role Access')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'role-access',
})
export class RoleAccessController {
  constructor(private readonly roleAccessService: RoleAccessService) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(@Body() createMenuDto: CreateMenuDto, @Agata() agata: AgataHeaders) {
    return this.roleAccessService.create(createMenuDto, agata);
  }

  @Post('detail')
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  createBulk(@Body() dto: UpdateBulkRoleAccessDto) {
    return this.roleAccessService.createBulk(dto);
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(@Query() query: QueryParamsDto) {
    return this.roleAccessService.findAll(query);
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('id') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.roleAccessService.findOne(id);
  }

  @Get('detail')
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'role_id', required: false })
  @ResponseMessage(responseMessage.SUCCESS)
  findByDetail(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('role_id') role_id?: string,
  ) {
    const query = { role_id };
    return this.roleAccessService.findByDetail(page, limit, query);
  }

  @Put()
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(
    @Query('id') id: string,
    @Body() updateMenuDto: UpdateMenuDto,
    @Agata() agata: AgataHeaders,
  ) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.roleAccessService.update(id, updateMenuDto, agata);
  }

  @Delete()
  @ResponseMessage(responseMessage.SUCCESS_DELETE)
  delete(@Query('id') id: string, @Agata() agata: AgataHeaders) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.roleAccessService.remove(id, agata);
  }
}
