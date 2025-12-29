import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles-header.decorator';
import { ICurrentUser } from '../interface/current-user.interface';
import { CacheService } from '../services/cache/cache.service';

@Injectable()
export class RoleHeaderGuard implements CanActivate {
  private readonly context: string = 'user-role';
  constructor(
    private readonly reflector: Reflector,
    private readonly cacheService: CacheService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    const request = context.switchToHttp().getRequest();
    const userId = request.headers['x-user-id'] as string;

    const params = {
      nik: userId,
    };

    const currentUser = (await this.cacheService.get(
      this.context + `-${userId}`,
      {
        params,
      },
    )) as ICurrentUser;

    if (!currentUser?.role)
      throw new ForbiddenException('User role not found in cache');

    request.user = {
      short_nik: userId,
      role: currentUser.role,
      payroll_area_code: currentUser.payroll_area_code,
      payroll_area_name: currentUser.payroll_area_name,
    };

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    if (!requiredRoles.includes(currentUser.role)) {
      throw new ForbiddenException('Access denied');
    }

    return true;
  }
}
