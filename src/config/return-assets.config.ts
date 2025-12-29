import { HttpModuleOptions } from '@nestjs/axios';

export const returnAssetsConfig: HttpModuleOptions = {
  baseURL: process.env.DEARIS_BASE_URL,
};
