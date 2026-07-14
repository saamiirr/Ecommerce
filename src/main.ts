import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PORT } from './config';
import { ValidationPipe } from '@nestjs/common';
import {
  LanguageInterceptor,
  TransformInterceptor,
  WatchInterceptor,
} from './common/interceptor';

import * as express from 'express';
import { resolve } from 'path';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use('/upload', express.static(resolve(`./uploads`)));

  app.enableCors();
  app.use('/order/webhook', express.raw({ type: 'application/json' }));

  app.useGlobalInterceptors(
    new WatchInterceptor(),
    new LanguageInterceptor(),
    new TransformInterceptor(),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      stopAtFirstError: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}
bootstrap();
