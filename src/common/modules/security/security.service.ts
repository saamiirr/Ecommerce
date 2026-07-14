import { Injectable } from '@nestjs/common';
import crypto from 'node:crypto';
import { compare, hash } from 'bcrypt';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SecurityService {
  constructor(private readonly configService: ConfigService) {}

  generateHash = async ({
    plaintext,
    salt = Number(this.configService.get<string>('SALT_ROUND')),
  }: {
    plaintext: string;
    salt?: number;
  }): Promise<string> => {
    return await hash(plaintext, salt);
  };

  compareHash = async ({
    plaintext,
    ciphertext,
  }: {
    plaintext: string;
    ciphertext: string;
  }): Promise<boolean> => {
    return await compare(plaintext, ciphertext);
  };

  generateEncryption = async (plaintext: string): Promise<string> => {
    const iv = crypto.randomBytes(
      Number(this.configService.get<string>('IV_LENGTH')),
    );

    const cipherIV = crypto.createCipheriv(
      'aes-256-cbc',
      this.configService.get<string>('ENC_SECRET_KEY') as string,
      iv,
    );

    let ciphertext = cipherIV.update(plaintext, 'utf-8', 'hex');
    ciphertext += cipherIV.final('hex');

    return `${iv.toString('hex')}:${ciphertext}`;
  };

  generateDecryption = async (ciphertext: string): Promise<string> => {
    const [iv, encryptedText] = ciphertext.split(':') || ([] as string[]);

    if (!iv || !encryptedText) {
      throw new BadRequestException('Invalid encryption parse');
    }

    const ivLikeBinary = Buffer.from(iv, 'hex');
    const decipherIv = crypto.createDecipheriv(
      'aes-256-cbc',
      this.configService.get<string>('ENC_SECRET_KEY') as string,
      ivLikeBinary,
    );
    let plaintext = decipherIv.update(encryptedText, 'hex', 'utf-8');
    plaintext += decipherIv.final('utf-8');

    return plaintext;
  };
}
