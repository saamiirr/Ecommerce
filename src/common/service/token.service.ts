import { ConfigService } from '@nestjs/config';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { HydratedDocument, Types } from 'mongoose';
import { IUser } from '../interface';
import { randomUUID } from 'node:crypto';
import { CacheService } from './cache.service';
import { UserRepository } from '../repository';
import { JwtService } from '@nestjs/jwt';
import { RoleEnum, TokenTypeEnum } from '../enum';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

type SignaturesType = {
  accessSiganture: string;
  refreshSignature: string;
};

@Injectable()
export class TokenService {
  private ACCESS_TOKEN_EXPIRES_IN: number;
  private REFRESH_TOKEN_EXPIRES_IN: number;
  private SYSTEM_ACCESS_TOKEN_SECRET_KEY: string;
  private SYSTEM_REFRESH_TOKEN_SECRET_KEY: string;
  private USER_ACCESS_TOKEN_SECRET_KEY: string;
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly userRepository: UserRepository,
    private readonly redis: CacheService,
  ) {
    this.ACCESS_TOKEN_EXPIRES_IN = Number(
      this.configService.get<string>('ACCESS_TOKEN_EXPIRES_IN'),
    );
    this.REFRESH_TOKEN_EXPIRES_IN = Number(
      this.configService.get<string>('REFRESH_TOKEN_EXPIRES_IN'),
    );
    this.SYSTEM_ACCESS_TOKEN_SECRET_KEY = this.configService.get<string>(
      'SYSTEM_ACCESS_TOKEN_SECRET_KEY',
    ) as string;
    this.SYSTEM_REFRESH_TOKEN_SECRET_KEY = this.configService.get<string>(
      'SYSTEM_REFRESH_TOKEN_SECRET_KEY',
    ) as string;
    this.USER_ACCESS_TOKEN_SECRET_KEY = this.configService.get<string>(
      'USER_ACCESS_TOKEN_SECRET_KEY',
    ) as string;
  }

  async sign({
    payload,
    secret = this.USER_ACCESS_TOKEN_SECRET_KEY,
    options,
  }: {
    payload: object;
    secret?: string;
    options?: SignOptions;
  }): Promise<string> {
    return await this.jwtService.signAsync(payload, { secret, ...options });
  }

  async verify({
    token,
    secret = this.USER_ACCESS_TOKEN_SECRET_KEY,
  }: {
    token: string;
    secret?: string;
  }): Promise<JwtPayload> {
    return await this.jwtService.verifyAsync(token, { secret });
  }

  detectSignaturesLevel = (role: RoleEnum): SignaturesType => {
    let signatures: SignaturesType;

    switch (role) {
      case RoleEnum.ADMIN:
        signatures = {
          accessSiganture: this.SYSTEM_ACCESS_TOKEN_SECRET_KEY,
          refreshSignature: this.SYSTEM_REFRESH_TOKEN_SECRET_KEY,
        };
        break;
      default:
        signatures = {
          accessSiganture: this.USER_ACCESS_TOKEN_SECRET_KEY,
          refreshSignature: this.USER_ACCESS_TOKEN_SECRET_KEY,
        };
        break;
    }

    return signatures;
  };

  getTokenSignature = ({
    tokenType = TokenTypeEnum.ACCESS,
    level,
  }: {
    tokenType: TokenTypeEnum;
    level: RoleEnum;
  }) => {
    const { accessSiganture, refreshSignature } =
      this.detectSignaturesLevel(level);
    let signature: string;

    switch (tokenType) {
      case TokenTypeEnum.REFRESH:
        signature = refreshSignature;
        break;
      default:
        signature = accessSiganture;
        break;
    }

    return signature;
  };
  decodedToken = async ({
    token,
    tokenType = TokenTypeEnum.ACCESS,
  }: {
    token: string;
    tokenType?: TokenTypeEnum;
  }): Promise<{
    user: HydratedDocument<IUser>;
    decoded: JwtPayload;
  }> => {
    const decoded = jwt.decode(token) as JwtPayload;
    if (!decoded?.aud?.length) {
      throw new BadRequestException('Missing token audience');
    }

    const [tokenApproach, level] = decoded.aud || [];

    if (tokenApproach == undefined || level == undefined) {
      throw new BadRequestException('Missing token audience');
    }
    if (tokenType !== (tokenApproach as unknown as TokenTypeEnum)) {
      throw new ConflictException(
        `Unexpected token mechanism we expected ${tokenType} while you used ${tokenApproach}`,
      );
    }

    if (
      decoded.jti &&
      (await this.redis.get(
        this.redis.revokeTokenKey({
          userId: decoded.sub as string,
          jti: decoded.jti,
        }),
      ))
    ) {
      throw new UnauthorizedException('Invalid login session');
    }

    const secret = this.getTokenSignature({
      tokenType: tokenApproach as unknown as TokenTypeEnum,
      level: level as unknown as RoleEnum,
    });
    const verifiedData = jwt.verify(token, secret);

    const user = await this.userRepository.findOne({
      filter: { _id: verifiedData.sub },
    });

    if (!user) {
      throw new NotFoundException('Not registered account');
    }

    if (
      user.changeCredentialsTime &&
      user.changeCredentialsTime?.getTime() >=
        ((decoded.iat as number) || 0) * 1000
    ) {
      throw new UnauthorizedException('Invalid login session');
    }
    return { user, decoded };
  };

  createLoginCredentials = async (
    user: HydratedDocument<IUser>,
    issuer: string,
  ): Promise<{ access_token: string; refresh_token: string }> => {
    const { accessSiganture, refreshSignature } = this.detectSignaturesLevel(
      user.role,
    );

    const jwtid = randomUUID();
    const access_token = await this.sign({
      payload: { sub: user._id, extra: 250 },
      secret: accessSiganture,
      options: {
        issuer,
        audience: [
          TokenTypeEnum.ACCESS as unknown as string,
          user.role as unknown as string,
        ],
        expiresIn: this.ACCESS_TOKEN_EXPIRES_IN,
        jwtid,
      },
    });

    const refresh_token = await this.sign({
      payload: { sub: user._id, extra: 250 },
      secret: refreshSignature,
      options: {
        issuer,
        audience: [
          TokenTypeEnum.REFRESH as unknown as string,
          user.role as unknown as string,
        ],
        expiresIn: this.REFRESH_TOKEN_EXPIRES_IN,
        jwtid,
      },
    });
    return { access_token, refresh_token };
  };

  async createRevokeToken({
    userId,
    jti,
    ttl,
  }: {
    userId: Types.ObjectId | string;
    jti: string;
    ttl: number;
  }) {
    await this.redis.set({
      key: this.redis.revokeTokenKey({ userId, jti }),
      value: jti,
      ttl,
    });
  }
}
