import { Body, Controller, Param, Patch } from '@nestjs/common';
import { ApiBasicAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { UpdateStatusSanctionApproval } from './dto/update-status-sanction-approval.dto';
import { SanctionApprovalService } from './sanction-approval.service';

@ApiTags('Sanction Approvals')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'sanction-approvals',
})
export class SanctionApprovalController {
  constructor(
    private readonly sanctionApprovalService: SanctionApprovalService,
  ) {}

  @Patch(':id/status')
  @ApiBody({ type: UpdateStatusSanctionApproval })
  @ResponseMessage(responseMessage.SUCCESS_UPDATE)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateStatusSanctionApproval,
    @Agata() agata: AgataHeaders,
  ) {
    return this.sanctionApprovalService.updateStatus(id, dto, agata);
  }
}
