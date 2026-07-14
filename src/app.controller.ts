import { S3Service } from './common/service/s3.service';
import {
  Controller,
  Get,
  Inject,
  Req,
  Res,
  UseInterceptors,
} from '@nestjs/common';
import { AppService } from './app.service';
import { pipeline } from 'node:stream';
import { promisify } from 'node:util';
import type { Request, Response } from 'express';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { CustomCacheInterceptor } from './common/interceptor';
import { ttl } from './common/decorator';
const s3WriteStream = promisify(pipeline);
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly s3Service: S3Service,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  @ttl(30)
  @UseInterceptors(CustomCacheInterceptor)
  @Get()
  getHello() {
    console.log('IN');
    const data = Date.now();

    return data;
    // return this.appService.getHello();
  }

  @Get('sayHi')
  sayHi(): any {
    return { message: 'Done' };
  }

  @Get('/uploads/*path')
  async getFile(@Req() req: Request, @Res() res: Response) {
    const { download, fileName } = req.query as {
      download: string;
      fileName: string;
    };
    const { path } = req.params as { path: string[] };
    const Key = path.join('/');

    const { Body, ContentType } = await this.s3Service.getAsset({ Key });

    res.setHeader('Content-Type', ContentType || 'application/octet-stream');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');

    if (download === 'true') {
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${fileName || Key.split('/').pop()}"`,
      ); // only apply it for  download
    }

    return await s3WriteStream(Body as NodeJS.ReadableStream, res);
  }

  @Get('/pre-signed/*path')
  async getFileLink(@Req() req: Request) {
    const { download, fileName } = req.query as {
      download: string;
      fileName: string;
    };
    const { path } = req.params as { path: string[] };
    const Key = path.join('/');

    return await this.s3Service.createPreSignedFetchLink({
      Key,
      download,
      fileName,
    });
  }
}
