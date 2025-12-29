import { Body, Controller, Post } from '@nestjs/common';
import { ApiBasicAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { OffBoardingTaskService } from './offboarding-task.service';

@ApiTags('Offboarding Module General')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-task',
})
export class OffBoardingTaskController {
  constructor(
    private readonly offboardingTaskService: OffBoardingTaskService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiBody({ required: true, type: String })
  async findAll(
    @Agata() agata: AgataHeaders,
    @Body('short_nik') short_nik?: string,
  ) {
    const result = await this.offboardingTaskService.find(short_nik, agata);
    return result;
  }
}
