import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CacheService } from '../service';
import { Reflector } from '@nestjs/core';
import { personalCacheName, ttlName } from '../decorator';
import { CtxType, IAuthReq } from '../interface';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class CustomCacheInterceptor implements NestInterceptor {
  constructor(
    private readonly redis: CacheService,
    private readonly reflector: Reflector,
  ) {}
  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const ttl: number =
      this.reflector.getAllAndOverride<number>(ttlName, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 10;
    const usePersonalUser: boolean =
      this.reflector.getAllAndOverride<boolean>(personalCacheName, [
        context.getHandler(),
        context.getClass(),
      ]) ?? false;
    let url!: string;
    let userId!: string;
    let req!: IAuthReq;
    let ctx!: GqlExecutionContext;
    switch (context.getType<CtxType>()) {
      case 'http':
        req = context.switchToHttp().getRequest<IAuthReq>();
        url = context.switchToHttp().getRequest<Request>().url;
        userId = req.credentials?.user?._id?.toString();
        break;

      case 'graphql':
        ctx = GqlExecutionContext.create(context);

        url = JSON.stringify({
          key: ctx.getInfo().path.key,
          typename: ctx.getInfo().path.typename,
          args: ctx.getArgs(),
        });
        break;
      default:
        break;
    }

    const cacheKey = this.redis.getCacheKey(
      url,
      usePersonalUser ? userId : undefined,
    );
    console.log({ cacheKey });
    const data = await this.redis.get(cacheKey);

    if (data) {
      return of(data);
    }

    return next.handle().pipe(
      tap((value: string) => {
        void this.redis.set({ key: cacheKey, value, ttl });
      }),
    );
  }
}
