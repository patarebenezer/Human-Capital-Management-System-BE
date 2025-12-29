import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import {
  ARRAY_FIELDS,
  NUMERIC_FIELDS,
  OBJECT_FIELDS,
} from 'src/shared/utils/constant';

@Injectable()
export class ParseFormDataInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();

    if (req.body) {
      const body = req.body;

      this.parseFields(body, ARRAY_FIELDS, this.parseArrayField);
      this.parseFields(body, NUMERIC_FIELDS, this.parseNumericField);
      this.parseFields(body, OBJECT_FIELDS, this.parseObjectField);
    }

    return next.handle();
  }

  private parseFields(
    body: Record<string, any>,
    fields: string[],
    parser: (value: any, key: string) => any,
  ): void {
    for (const key of fields) {
      const value = body[key];
      if (value && typeof value === 'string') {
        body[key] = parser(value, key);
      }
    }
  }

  private parseArrayField(value: string): any {
    try {
      return JSON.parse(value);
    } catch {
      return [value];
    }
  }

  private parseNumericField(value: string): number {
    const parsed = Number(value);
    return isNaN(parsed) ? 0 : parsed;
  }

  private parseObjectField(value: string, key: string): any {
    try {
      return JSON.parse(value);
    } catch {
      console.warn(`Failed to parse field ${key}`);
      return value;
    }
  }
}
