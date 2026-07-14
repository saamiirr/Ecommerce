import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { TokenService } from '../service';
import { TokenTypeEnum } from '../enum';

export const preAuthMiddleware = (
  req: Request & { tokenType: TokenTypeEnum },
  res: Response,
  next: NextFunction,
) => {
  if (!req.headers['authorization']) {
    return res.status(401).json({ message: 'Missing Authorization' });
  }
  next();
};

@Injectable()
export class AuthenticationMiddleware implements NestMiddleware {
  constructor(private readonly tokenService: TokenService) {}
  async use(
    req: Request & { tokenType: TokenTypeEnum },
    res: Response,
    next: NextFunction,
  ) {
    const token = req.headers['authorization']?.split(' ')[1] as string;
    const { user, decoded } = await this.tokenService.decodedToken({
      token,
      tokenType: req.tokenType,
    });
    console.log({ user, decoded });
    next();
  }
}
