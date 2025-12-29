export const MinioServiceToken = Symbol('MinioServiceToken');

export interface MinioService {
  uploadFile(file: Express.Multer.File): Promise<string>;
  getFile(url: string): Promise<{
    buffer: Buffer;
    mimetype: string;
    originalname: string;
  }>;
}
