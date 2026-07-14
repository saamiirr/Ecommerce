import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { TokenService } from '../service';
import { CtxType, IAuthReq, IAuthSocket } from '../interface';
import { Reflector } from '@nestjs/core';
import { TokenTypeEnum } from '../enum';
import { tokenTypeName } from '../decorator';
import { GqlExecutionContext } from '@nestjs/graphql';
import { getAuthSocket } from '../utils';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokenService: TokenService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const tokenType =
        this.reflector.getAllAndOverride<TokenTypeEnum>(tokenTypeName, [
          context.getHandler(),
          context.getClass(),
        ]) ?? TokenTypeEnum.ACCESS;

      let req!: IAuthReq | IAuthSocket;
      let authorization: string | undefined;
      switch (context.getType<CtxType>()) {
        case 'http':
          req = context.switchToHttp().getRequest() as IAuthReq;
          authorization = req.headers['authorization'];
          break;

        case 'graphql':
          req = GqlExecutionContext.create(context).getContext()
            .req as IAuthReq;
          authorization = req.headers['authorization'];
          break;

        case 'ws':
          req = context.switchToWs().getClient() as IAuthSocket;
          authorization = 'Bearer ' + getAuthSocket(req);
          break;

        default:
          break;
      }

      if (!authorization) {
        return false;
      }

      const [key, credentials] = authorization?.split(' ') || [];

      if (!key || !credentials) {
        throw new UnauthorizedException(
          'Missing authentication key or invalid approach',
        );
      }

      req.credentials = await this.tokenService.decodedToken({
        token: credentials,
        tokenType,
      });

      return true;
    } catch (error: any) {
      throw new BadRequestException(
        error.message || 'Invalid or expired token',
      );
    }
  }
}
