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
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { CreateLookupDto } from './dto/create-lookup.dto';
import { FindAllLookupDto, FindOneLookupDto } from './dto/find-lookup.dto';
import { UpdateLookupDto } from './dto/update-lookup.dto';
import { LookupService } from './lookup.service';

@ApiTags('Lookup')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'lookup',
})
export class LookupController {
  constructor(private readonly lookupService: LookupService) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body() createLookupDto: CreateLookupDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.lookupService.create(createLookupDto, agata);
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query() { name, label, value, sort }: FindAllLookupDto,
  ) {
    const params: FindAllLookupDto = {
      name,
      label,
      value,
      sort,
    };
    const pagination = { page, limit };
    return this.lookupService.findAll(params, pagination);
  }

  @Get('phk-options')
  @ResponseMessage(responseMessage.SUCCESS)
  findPHK() {
    return this.lookupService.getLookupPHK();
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query() { name, label, value, sort }: FindOneLookupDto) {
    const params: FindOneLookupDto = {
      name,
      label,
      value,
      sort,
    };
    return this.lookupService.findOne(params);
  }

  @Put()
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  update(
    @Query() { name, label, value, sort }: FindOneLookupDto,
    @Body() updateLookupDto: UpdateLookupDto,
    @Agata() agata: AgataHeaders,
  ) {
    const params: FindOneLookupDto = { name, label, value, sort };
    return this.lookupService.update(params, updateLookupDto, agata);
  }

  @Delete()
  @ResponseMessage(responseMessage.SUCCESS_DELETE)
  remove(@Query() { name, label, value, sort }: FindOneLookupDto) {
    const params: FindOneLookupDto = { name, label, value, sort };
    return this.lookupService.remove(params);
  }
}
