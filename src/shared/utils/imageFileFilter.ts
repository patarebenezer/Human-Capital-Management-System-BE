import { BadRequestException } from '@nestjs/common';

export const imageFileFilter = (req, file, callback) => {
  if (!file.originalname.match(/\.(pdf)$/)) {
    return callback(
      new BadRequestException({
        status: 'error',
        message: 'Only PDF files are allowed',
      }),
      false,
    );
  }
  callback(null, true);
};
