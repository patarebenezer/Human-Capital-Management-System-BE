import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { BsreSignDocumentDto } from './bsre-sign-document.dto';
import { BsreService } from './bsre.interface';

@Injectable()
export class BsreServiceImpl implements BsreService {
  constructor(private readonly configService: ConfigService) {}
  async signDocument(dto: BsreSignDocumentDto): Promise<any> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      return {
        buffer: Buffer.from(''),
        mimetype: 'application/pdf',
        originalname: dto.file.originalname,
      };
    }

    const bsreUrl = this.configService.get<string>('BSRE_URL');
    const bsreLinkQr = this.configService.get<string>('BSRE_LINK_QR');
    const bsreAuthorization =
      this.configService.get<string>('BSRE_AUTHORIZATION');

    if (!bsreUrl || !bsreLinkQr || !bsreAuthorization) {
      throw new InternalServerErrorException(
        'BSRE configuration is not properly set',
      );
    }

    if (this.configService.get<string>('NODE_ENV') === 'development') {
      dto.nik = this.configService.get<string>('BSRE_NIK_TEST') || dto.nik;
    }

    try {
      const formData = new FormData();
      formData.append('nik', dto.nik);
      formData.append('passphrase', dto.passphrase);
      formData.append('tampilan', dto.tampilan);
      formData.append('image', dto?.image?.toString());
      formData.append(
        'file',
        new Blob([new Uint8Array(dto?.file?.buffer)], {
          type: dto?.file?.mimetype,
        }),
        dto?.file?.originalname,
      );
      formData.append('linkQR', bsreLinkQr);
      formData.append('halaman', dto.halaman);

      const response = await axios.post(bsreUrl + '/api/sign/pdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: 'Basic ' + bsreAuthorization,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error signing document with BSRE:', error);
      throw new BadRequestException('Failed to sign document with BSRE');
    }
  }
}
