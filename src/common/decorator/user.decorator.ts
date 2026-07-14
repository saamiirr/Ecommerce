import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { HUserDocument } from '../model';
import { CtxType, IAuthReq, IAuthSocket } from '../interface';
import { GqlExecutionContext } from '@nestjs/graphql';

export const User = createParamDecorator(
  (data: unknown, context: ExecutionContext) => {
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
        const client = context.switchToWs().getClient<IAuthSocket>();
        user = client.credentials.user;
        break;
        break;
      default:
        break;
    }

    return user;
  },
);
