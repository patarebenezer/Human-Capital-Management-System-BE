import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBasicAuth,
  ApiBody,
  ApiConsumes,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { Agata } from 'src/shared/decorators/agata.decorator';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { responseMessage } from 'src/shared/utils/constant';
import { UpdateApprovalDto } from '../submission-phk/dto/update-approval.dto';
import { CreateOffboardingTaskBillPaymentDto } from './dto/create-offboarding-task-bill-payment.dto';
import { FindAllOffboardingTaskBillPaymentDto } from './dto/find-offboarding-task-bill-payment.dto';
import { OffboardingTaskBillPayment } from './entities/offboarding-task-bill-payment.entity';
import { OffboardingTaskBillPaymentService } from './offboarding-task-bill-payment.service';

@ApiTags('Offboarding Task Bill Payment')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'offboarding-task-bill-payment',
})
export class OffboardingTaskBillPaymentController {
  constructor(
    private readonly OffboardingTaskBillPaymentService: OffboardingTaskBillPaymentService,
  ) {}

  @Post()
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  create(
    @Body()
    createOffboardingTaskBillPaymentDto: CreateOffboardingTaskBillPaymentDto,
    @Agata() agata: AgataHeaders,
  ) {
    return this.OffboardingTaskBillPaymentService.create(
      createOffboardingTaskBillPaymentDto as unknown as OffboardingTaskBillPayment,
      agata,
    );
  }

  @Get()
  @ResponseMessage(responseMessage.SUCCESS)
  @ApiQuery({ name: 'short_nik', required: false, type: String })
  findAll(
    @Query() { page, limit }: OptionalPaginationParamsDto,
    @Query() query: FindAllOffboardingTaskBillPaymentDto,
  ) {
    const { short_nik } = query;
    return this.OffboardingTaskBillPaymentService.findAll(
      short_nik,
      page,
      limit,
    );
  }

  @Get('find')
  @ResponseMessage(responseMessage.SUCCESS)
  findOne(@Query('uuid') id: string) {
    if (!isUUID(id)) {
      throw new BadRequestException('Invalid UUID format');
    }
    return this.OffboardingTaskBillPaymentService.findOne(id);
  }

  @Patch(':id/approval')
  @ResponseMessage(responseMessage.SUCCESS)
  submissionPhkAbsenApproval(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateApprovalDto,
  ) {
    return this.OffboardingTaskBillPaymentService.updateStatus(
      id,
      dto.isApproved,
      dto.comment,
    );
  }

  @Post('/list')
  @ApiBody({ required: true, type: String })
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  async getPelunasanTagihan(
    @Agata() agata: AgataHeaders,
    @Body('submission_phk_id') submission_phk_id: string,
  ) {
    return this.OffboardingTaskBillPaymentService.getPelunasanTagihan(
      submission_phk_id,
      agata,
    );
  }

  @Post('/detail-data')
  @ApiBody({ required: true, type: String })
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  async getDataDetail(@Agata() agata: AgataHeaders, @Body('id') id: string) {
    return this.OffboardingTaskBillPaymentService.getDetail(
      id,
      agata,
    ) as unknown;
  }
  @Post('submit')
  @UseInterceptors(FileInterceptor('payment_file'))
  @ApiConsumes('multipart/form-data')
  async sendData(
    @Body() data: OffboardingTaskBillPayment,
    @UploadedFile() paymentFile: Express.Multer.File, // 📌 tambahkan ini
  ) {
    console.log('body:', data);
    console.log('file:', paymentFile);
    return this.OffboardingTaskBillPaymentService.saveData({
      ...data,
      payment_file: paymentFile,
    });
  }
}
