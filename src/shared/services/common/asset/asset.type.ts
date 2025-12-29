type BaseResponse = {
  responseCode: string;
  responseDesc: string;
  httpRequestId: string;
  timestamp: string;
};

export type OAuthResponse = BaseResponse & {
  data: {
    access_token: string;
    expires_in: number;
    scope: string;
    token_type: string;
  };
};

export type StreamRequest = {
  minio_module: string;
  minio_service: string;
  file: Express.Multer.File;
  minio_file_type: string;
  minio_file_category: string;
};

export type StreamResponse = BaseResponse & {
  data: {
    url_get: string;
  };
};
