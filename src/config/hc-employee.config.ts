import { HttpModuleOptions } from '@nestjs/axios';

const username = process.env.HC_EMPLOYEE_BASIC_USERNAME;
const password = process.env.HC_EMPLOYEE_BASIC_PASSWORD;

export const hcEmployeeConfig: HttpModuleOptions = {
  baseURL: process.env.HC_EMPLOYEE_BASE_URL,
  auth: {
    username,
    password,
  },
};
