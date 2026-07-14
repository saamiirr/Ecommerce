import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { TokenService } from '../service';
import { CtxType, IAuthSocket, type IAuthReq } from '../interface';
import { Reflector } from '@nestjs/core';
import { RoleEnum, TokenTypeEnum } from '../enum';
import { roleName } from '../decorator';
import { HUserDocument } from '../model';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokenService: TokenService,
  ) {}
  canActivate(context: ExecutionContext): Promise<boolean> | boolean {
    const roles =
      this.reflector.getAllAndOverride<RoleEnum[]>(roleName, [
        context.getHandler(),
        context.getClass(),
      ]) ?? TokenTypeEnum.ACCESS;

    let user!: HUserDocument;
    switch (context.getType<CtxType>()) {
      case 'http':
        user = context.switchToHttp().getRequest<IAuthReq>().credentials.user;
        break;

      case 'graphql':
        user = (
          GqlExecutionContext.create(context).getContext().req as IAuthReq
        ).credentials.user;
        break;

      case 'ws':
        user = context.switchToWs().getClient<IAuthSocket>().credentials.user;
        break;

      default:
        break;
    }
    if (!user) {
      return false;
    }

    return roles.includes(user.role);
  }
}
