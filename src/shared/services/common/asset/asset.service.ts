import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import FormData from 'form-data';
import { lastValueFrom } from 'rxjs';
import { typeOauthMCGW, uploadFileConfig } from 'src/shared/utils/constant';
import { exceptionHandler } from '../exception';
import { OAuthResponse, StreamResponse } from './asset.type';

@Injectable()
export class AssetService {
  constructor(private readonly httpService: HttpService) {}

  private readonly MCGW_BASE_URL_AUTH = process.env.MCGW_BASE_URL_AUTH;
  private readonly MICROGATEWAY_URL_OAUTH = process.env.MICROGATEWAY_URL_OAUTH;
  private readonly MCGW_BASE_URL_SERVICE = process.env.MCGW_BASE_URL_SERVICE;

  private readonly MINIO_MODULE = process.env.MINIO_MODULE;
  private readonly MINIO_SERVICE = process.env.MINIO_SERVICE;

  private readonly validTypes = ['document', 'image', 'doc'];
  private readonly validCategories = ['pdf', 'image'];

  async getOAuthToken(typeOauth: string = '') {
    let baseUrlOauth = process.env.AGATA_BASE_URL;
    let serviceOauthUrl = `oauth/token`;
    let basicUname = process.env.AGATA_BASIC_AUTH_USERNAME;
    let basicPass = process.env.AGATA_BASIC_AUTH_PASSWORD;

    if (typeOauth == typeOauthMCGW) {
      baseUrlOauth = this.MCGW_BASE_URL_AUTH;
      serviceOauthUrl = `microgateway/mcgw-oauth/token`;
      basicUname = process.env.MCGW_BASIC_AUTH_USERNAME;
      basicPass = process.env.MCGW_BASIC_AUTH_PASSWORD;
    }

    const { data } = await lastValueFrom(
      this.httpService.post<OAuthResponse>(
        `${baseUrlOauth}/${serviceOauthUrl}`,
        {
          grant_type: 'client_credentials',
        },
        {
          auth: {
            username: basicUname,
            password: basicPass,
          },
        },
      ),
    );

    exceptionHandler(data);

    return data.data.access_token;
  }

  async previewFile(fileName: string, type: string) {
    if (!this.validTypes.includes(type)) {
      throw new Error('Invalid file type');
    }

    if (
      type === 'image' &&
      !['png', 'jpg', 'jpeg'].some((ext) =>
        fileName.toLowerCase().endsWith(`.${ext}`),
      )
    ) {
      throw new BadRequestException('Invalid file type');
    }

    if (type === 'document' && !fileName.toLowerCase().endsWith('.pdf')) {
      throw new BadRequestException('Invalid file type');
    }

    const token = await this.getOAuthToken(typeOauthMCGW);

    const { data } = await lastValueFrom(
      this.httpService.get(
        `${this.MCGW_BASE_URL_SERVICE}/microgateway/mcgw-common-asset/1.0/category/${type}/${this.MINIO_MODULE}/${this.MINIO_SERVICE}/preview/${fileName}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: 'arraybuffer',
        },
      ),
    );

    if (!(data instanceof Buffer)) {
      exceptionHandler(data);
    }

    return data;
  }

  async uploadFile(file: Express.Multer.File, type: string, category: string) {
    if (!this.validTypes.includes(type)) {
      throw new Error('Invalid file type');
    }

    if (!this.validCategories.includes(category)) {
      throw new Error('Invalid file category');
    }

    const token = await this.getOAuthToken(typeOauthMCGW);
    const bodyRequestFormData = new FormData();

    bodyRequestFormData.append('file', Buffer.from(file.buffer), {
      filename: file.originalname.toLowerCase(),
      contentType: file.mimetype,
    });
    bodyRequestFormData.append('minio_module', this.MINIO_MODULE);
    bodyRequestFormData.append('minio_service', this.MINIO_SERVICE);
    bodyRequestFormData.append('minio_file_type', type);
    bodyRequestFormData.append('minio_file_category', category);

    let endpoint = '/microgateway/mcgw-common-asset/1.0/stream';

    // file size if under 1 MB
    if (file.size < uploadFileConfig.MIN.size) {
      endpoint = '/microgateway/mcgw-common-asset/1.0/single';
    }

    const { data } = await lastValueFrom(
      this.httpService.post<StreamResponse>(
        `${this.MCGW_BASE_URL_SERVICE}${endpoint}`,
        bodyRequestFormData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
            'Content-Length': `${bodyRequestFormData.getLengthSync()}`,
          },
        },
      ),
    );

    exceptionHandler(data);

    return data.data.url_get;
  }
}
