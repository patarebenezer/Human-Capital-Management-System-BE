import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBasicAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { RolesHeader } from 'src/shared/decorators/roles-header.decorator';
import { RoleHeaderGuard } from 'src/shared/guards/roles.guard';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { ICurrentUser } from 'src/shared/interface/current-user.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { UserRole } from 'src/shared/utils/enum';
import { ChangeStatusEthicsLhppDto } from './dto/change-status-ethics-lhpp.dto';
import { CreateEthicsLhppDto } from './dto/create-ethics-lhpp.dto';
import { FindAllEtchicsLhppDto } from './dto/find-ethics-lhpp.dto';
import { EthicsLhppService } from './ethics-lhpp.service';

@ApiTags('Ecthics LHPP')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'ethics-lhpp',
})
export class EthicsLhppController {
  constructor(private readonly ethicsLhppService: EthicsLhppService) {}

  @Post()
  @ApiBody({ type: CreateEthicsLhppDto })
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body() createEthicsLhppDto: CreateEthicsLhppDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.ethicsLhppService.create(createEthicsLhppDto, agata);
  }

  @Get()
  @UseGuards(RoleHeaderGuard)
  @RolesHeader(UserRole.ADMP, UserRole.ADMW)
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(
    @Query() query: FindAllEtchicsLhppDto,
    @Agata() agata: AgataHeaders,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.ethicsLhppService.findAll(query, agata, user);
  }

  @Get('iais_case_code/count')
  @ResponseMessage(responseMessage.SUCCESS)
  getCountByCaseCategory() {
    return this.ethicsLhppService.getCountByCaseCategory();
  }

  @Get(':id')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Param('id') id: string) {
    return this.ethicsLhppService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(RoleHeaderGuard)
  @RolesHeader(UserRole.ADMP, UserRole.ADMW)
  @ApiBody({ type: ChangeStatusEthicsLhppDto })
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(
    @Param('id') id: string,
    @Agata() agata: AgataHeaders,
    @Body() changeStatusEthicsLhppDto: ChangeStatusEthicsLhppDto,
    @CurrentUser() user: ICurrentUser,
  ) {
    return this.ethicsLhppService.changeStatusApprovalLhpp(
      id,
      agata,
      changeStatusEthicsLhppDto,
      user,
    );
  }
}
