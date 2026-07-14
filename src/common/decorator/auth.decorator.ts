import { applyDecorators, UseGuards } from '@nestjs/common';
import { AuthenticationGuard, AuthorizationGuard } from '../guard';
import { RoleEnum, TokenTypeEnum } from '../enum';
import { Token } from './token.decorator';
import { Role } from './role.decorator';

export const Auth = (
  roles: RoleEnum[],
  tokenType: TokenTypeEnum = TokenTypeEnum.ACCESS,
) => {
  return applyDecorators(
    Token(tokenType),
    Role(roles),
    UseGuards(AuthenticationGuard, AuthorizationGuard),
  );
};
