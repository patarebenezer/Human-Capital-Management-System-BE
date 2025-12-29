import { Controller, Post } from '@nestjs/common';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { responseMessage } from 'src/shared/utils/constant';
import { SyncAbsensiProvider } from './providers/sync-absensi.provider';

@ApiTags('Scheduler')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'scheduler',
})
export class SchedulerController {
  constructor(private readonly syncAbsensi: SyncAbsensiProvider) {}

  @Post('sync-absensi')
  @ResponseMessage(responseMessage.SUCCESS)
  async syncAbsensiHandler() {
    return this.syncAbsensi.syncAbsensi();
  }
}
