import { Controller, Get, Inject, Param, Res } from '@nestjs/common';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import {
  MinioService,
  MinioServiceToken,
} from 'src/shared/services/minio/minio.interface';

@ApiTags('Files')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'files',
})
export class FileController {
  constructor(
    @Inject(MinioServiceToken)
    private readonly minioService: MinioService,
  ) {}

  @Get(':tag')
  async getfileImage(@Res() res: Response, @Param('tag') tag: string) {
    const imageBuffer = await this.minioService.getFile(tag);
    const { originalname, buffer } = imageBuffer;
    let contentType = 'application/pdf';

    if (
      originalname.endsWith('.png') ||
      originalname.endsWith('.jpg') ||
      originalname.endsWith('.jpeg')
    ) {
      contentType = 'image/png';
    }

    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${tag}"`);
    res.send(buffer);
  }
}
