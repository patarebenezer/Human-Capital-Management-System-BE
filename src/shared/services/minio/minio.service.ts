import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { responseMessage } from 'src/shared/utils/constant';
import { ErrorException } from 'src/shared/utils/custom.exceptions';
import { MinioService } from './minio.interface';

@Injectable()
export class MinioServiceImpl implements MinioService {
  constructor(private readonly configService: ConfigService) {}
  private readonly username = process.env.MINIO_BASIC_USERNAME;
  private readonly password = process.env.MINIO_BASIC_PASSWORD;
  async uploadFile(data: Express.Multer.File): Promise<string> {
    try {
      if (['test'].includes(this.configService.get('NODE_ENV'))) {
        return this.configService.get<string>('DEFAULT_MINIO_FILE_URL');
      }
      const formData = new FormData();
      formData.append(
        'minio_module',
        this.configService.get<string>('MINIO_MODULE') ?? 'kamila',
      );

      const fileType = this.checkFileType(data);
      const fileTypeFromMime = this.getFileTypeFromMime(data);

      formData.append('minio_service', 'minio');
      formData.append('minio_file_type', fileType);
      formData.append('minio_file_category', fileTypeFromMime);
      formData.append(
        'file',
        new Blob([new Uint8Array(data.buffer)], { type: data.mimetype }),
        data.originalname,
      );

      const response = await axios.post(
        this.configService.get<string>('MINIO_URL') + '/asset/stream',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          auth: {
            username: this.username,
            password: this.password,
          },
        },
      );
      console.log({ dataMemoryStoredFile: data, responseMinio: response.data });
      return response.data?.data?.url_get;
    } catch (error) {
      console.log({ errorUploadMinio: error });
      throw new ErrorException(
        responseMessage.INTERNAL_SERVER_ERROR,
        'cannot upload file to minio',
      );
    }
  }

  async fetchData<T>(fileTag: string): Promise<{
    buffer: Buffer;
    mimetype: string;
    originalname: string;
  }> {
    const module = this.configService.get<string>('MINIO_MODULE') ?? 'kamila';
    const service = 'minio';
    const tag = fileTag;

    // get file type from fileTag
    const type = fileTag.split('.');
    try {
      const imageTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
      const docTypes = ['pdf'];

      let category: string | undefined;
      if (imageTypes.includes(type[1])) {
        category = 'image';
      } else if (docTypes.includes(type[1])) {
        category = 'doc';
      } else {
        throw new BadRequestException('Unsupported file type');
      }

      const url =
        this.configService.get<string>('MINIO_URL') +
        `/asset/category/${category}/${module}/${service}/preview/${tag}`;

      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        auth: {
          username: this.username,
          password: this.password,
        },
      });

      return {
        buffer: response.data,
        mimetype: response.headers['content-type'],
        originalname: fileTag,
      };
    } catch (error) {
      console.log({ errorFetchMinio: error });
      throw new ErrorException(
        responseMessage.INTERNAL_SERVER_ERROR,
        'cannot fetch file from minio',
      );
    }
  }

  async getFile(imageTag: string) {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      return {
        buffer: Buffer.from(''),
        mimetype: 'image/png',
        originalname: imageTag,
      };
    }

    try {
      const response = await this.fetchData(imageTag);
      return response;
    } catch (error) {
      console.log({ errorGetImage: error });
      throw new ErrorException(
        responseMessage.INTERNAL_SERVER_ERROR,
        'cannot get image file by tag in minio',
      );
    }
  }

  checkFileType(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const mimetype = file.mimetype;

    const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const docTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (imageTypes.includes(mimetype)) {
      return 'image';
    } else if (docTypes.includes(mimetype)) {
      return 'document';
    } else {
      throw new BadRequestException('Unsupported file type');
    }
  }

  getFileTypeFromMime(file: Express.Multer.File): string {
    switch (file.mimetype) {
      case 'application/pdf':
        return 'pdf';
      case 'image/jpeg':
        return 'jpg';
      case 'image/png':
        return 'png';
      default:
        return 'unknown';
    }
  }
}
