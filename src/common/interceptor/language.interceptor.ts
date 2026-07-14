import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { IAuthReq } from '../interface';

@Injectable()
export class LanguageInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    let req: IAuthReq;
    switch (context.getType()) {
      case 'http':
        req = context.switchToHttp().getRequest<IAuthReq>();

        console.log({ lang: req.credentials?.user?.lang });
        req.headers['accept-language'] ??= req.credentials?.user?.lang ?? 'en';
        console.log({ lang: req.headers['accept-language'] });

        break;
      default:
        break;
    }
    return next.handle().pipe();
  }
}
