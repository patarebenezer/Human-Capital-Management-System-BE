import { NestMiddleware } from '@nestjs/common';
import { randomBytes, randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { responseMessage } from '../utils/constant';
import { ErrorException } from '../utils/custom.exceptions';

export class RequestMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction) {
    this.setHeaders(request);
    this.validateHeaders(request);
    this.setAgataObject(request);
    next();
  }

  private setHeaders(request: Request): void {
    const X_BRANCH_ID = process.env.X_BRANCH_ID;
    const X_ROLE_ID = process.env.X_ROLE_ID;
    const X_USER_ID = process.env.X_USER_ID;

    const requestId = request.header('x-request-id') || randomUUID();
    const clientId =
      request.header('x-client-id') || randomBytes(4).toString('hex');
    const userId = request.header('x-user-id') || X_USER_ID;
    const roleId = request.header('x-role-id') || X_ROLE_ID;

    request.headers['x-request-id'] = requestId;
    request.headers['x-client-id'] = clientId;
    request.headers['x-user-id'] = userId;
    request.headers['x-branch-id'] = X_BRANCH_ID;
    request.headers['x-role-id'] = roleId;
  }

  private validateHeaders(request: Request): void {
    this.validateHeaderLength(
      request,
      'x-user-id',
      15,
      'x-user-id length must less than or same 15 digits',
    );
    this.validateHeaderLength(
      request,
      'x-client-id',
      8,
      'x-client-id length must less than or same 8 digits',
    );
    this.validateHeaderLength(
      request,
      'x-branch-id',
      5,
      'x-branch-id length must less than or same 5 digits',
    );
  }

  private validateHeaderLength(
    request: Request,
    headerName: string,
    maxLength: number,
    errorMessage: string,
  ): void {
    const headerValue = request.header(headerName);
    if (headerValue && headerValue.length > maxLength) {
      throw new ErrorException(responseMessage.BAD_REQUEST, errorMessage);
    }
  }

  private setAgataObject(request: Request): void {
    request['agata'] = {
      reqId: request.header('x-request-id') || '',
      userId: request.header('x-user-id') || '',
      clientId: request.header('x-client-id') || '',
      roleId: request.header('x-role-id') || '',
      branchId: request.header('x-branch-id') || '',
      orgId: request.header('x-org-id') || '',
    };
  }
}
