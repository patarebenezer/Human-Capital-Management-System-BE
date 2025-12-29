import { Controller, Get } from '@nestjs/common';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'auth',
})
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('/sso')
  @ResponseMessage(responseMessage.SUCCESS)
  authSSO(@Agata() agata: AgataHeaders) {
    return this.authService.authSSO(agata);
  }
}
