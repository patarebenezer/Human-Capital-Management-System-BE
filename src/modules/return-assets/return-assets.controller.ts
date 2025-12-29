import { Body, Controller, Post } from '@nestjs/common';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { ReturnAssetsDetailSerialNumberDto } from './dto/return-assets-detail-serial-number.dto';
import { ReturnAssetsSubmissionPhkDto } from './dto/return-assets-submission-phk.dto';
import { AssetsPresenter } from './presenter/return-assets-presenter';
import { ReturnAssetsService } from './return-assets.service';

@ApiTags('DEARIS Return Assets')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'return-assets',
})
export class ReturnAssetsController {
  constructor(private readonly returnAssetsService: ReturnAssetsService) {}

  @Post('employee/submission-phk')
  @ResponseMessage(responseMessage.SUCCESS)
  async findAll(
    @Body() dto: ReturnAssetsSubmissionPhkDto,
    @Agata() agata: AgataHeaders,
  ) {
    return await this.returnAssetsService.findAll(dto, agata);
  }

  @Post('detail/serial-number')
  @ResponseMessage(responseMessage.SUCCESS)
  async findBySerialNumber(
    @Body() dto: ReturnAssetsDetailSerialNumberDto,
    @Agata() agata: AgataHeaders,
  ): Promise<AssetsPresenter> {
    return AssetsPresenter.mapToAssetsDetailPresenter(
      await this.returnAssetsService.findBySerialNumber(
        dto.serial_number,
        agata,
      ),
    );
  }
}
