import { BadRequestException } from '@nestjs/common';
import { responseMessage } from 'src/shared/utils/constant';
import { ErrorException } from 'src/shared/utils/custom.exceptions';

function showErrorLog(responseDesc: string) {
  if (process.env.NODE_ENV === 'development') {
    console.error(responseDesc);
  }
}

export function exceptionHandler(data: {
  responseCode: string;
  responseDesc: string;
  data: any;
}) {
  const { responseCode, responseDesc } = data;
  if (typeof responseDesc !== 'string' || responseDesc === '') {
    showErrorLog(responseDesc);
    throw new ErrorException(responseMessage.INTERNAL_SERVER_ERROR);
  }

  if (responseCode.startsWith('4')) {
    showErrorLog(responseDesc);
    throw new BadRequestException(responseDesc);
  }

  if (responseCode.startsWith('5')) {
    showErrorLog(responseDesc);
    throw new ErrorException(responseMessage.INTERNAL_SERVER_ERROR);
  }
}
