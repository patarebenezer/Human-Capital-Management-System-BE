import { Body, Controller, Post } from '@nestjs/common';
import { ApiBasicAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { EmployeeIdentity } from 'src/shared/types/general';
import { responseMessage } from 'src/shared/utils/constant';
import { OffboardingTaskIdentityConfirmationService } from './offboarding-task-identity-confirmation.service';

@ApiTags('Offboarding Identity Confirmation')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: '/offboarding-task/identity-confirmation',
})
export class OffboardingTaskIdentityConfirmationController {
  constructor(
    private readonly IdentityConfirmation: OffboardingTaskIdentityConfirmationService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiBody({ required: true, type: String })
  async findByNIK(
    @Body('short_nik') short_nik: string,
    @Agata() agata: AgataHeaders,
  ) {
    try {
      console.log(short_nik, agata, 'cek nik dan agata');
      const result = await this.IdentityConfirmation.find(short_nik, agata);
      return result;
    } catch (error) {
      console.error(
        '[Offboarding Task - Identity Confirmation] - Get Employee By NIK Common Service',
        error,
      );
      throw error;
    }
  }

  @Post('/confirmation')
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiBody({ required: true, type: String })
  async setConfirmed(@Body('data') data?: EmployeeIdentity) {
    try {
      const result = await this.IdentityConfirmation.setConfirmation(data);
      return result;
    } catch (error) {
      console.error(
        '[Offboarding Task - Identity Confirmation] - POST Employee By NIK Common Service',
        error,
      );
      throw error;
    }
  }
}
