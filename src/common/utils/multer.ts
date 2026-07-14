import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { diskStorage, memoryStorage } from 'multer';
import type { Request } from 'express';
import { resolve } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { IFile } from '../interface';
import { tmpdir } from 'os';
import { StorageApproachEnum } from '../enum';

export const fileFieldValidation = {
  image: ['image/jpeg', 'image/jpg', 'image/png'],
  video: ['video/mp4'],
};

export const cloudMulter = ({
  storageApproach = StorageApproachEnum.MEMORY,

  validation = [],
  folder = 'public',
  fileSize = 2,
}: {
  storageApproach?: StorageApproachEnum;

  validation?: string[];
  folder?: string;
  fileSize?: number;
}) => {
  return {
    storage:
      storageApproach == StorageApproachEnum.MEMORY
        ? memoryStorage()
        : diskStorage({
            destination: function (
              req: Request,
              file: Express.Multer.File,
              callback: (error: Error | null, destination: string) => void,
            ) {
              callback(null, tmpdir());
            },
            filename: function (
              req: Request,
              file: Express.Multer.File,
              callback: (error: Error | null, destination: string) => void,
            ) {
              callback(null, `${randomUUID()}__${file.originalname}`);
            },
          }),

    fileFilter(req: Request, file: IFile, callback: Function) {
      if (validation.length && !validation.includes(file.mimetype)) {
        return callback(new BadRequestException('Invalid File Format'));
      }
      return callback(null, true);
    },
    limits: { fileSize: fileSize * 1024 * 1024 },
  };
};
export const localMulter = ({
  validation = [],
  folder = 'public',
  fileSize = 2,
}: {
  validation?: string[];
  folder?: string;
  fileSize?: number;
}) => {
  return {
    storage: diskStorage({
      destination(req: Request, file: IFile, callback: Function) {
        const fullpath = resolve(`./uploads/${folder}`);
        if (!existsSync(fullpath)) {
          mkdirSync(fullpath, { recursive: true });
        }
        return callback(null, fullpath);
      },
      filename(req: Request, file: IFile, callback: Function) {
        const uniqueFileName = randomUUID() + '_' + file.originalname;
        file.finalPath = `uploads/${folder}`;
        callback(null, uniqueFileName);
      },
    }),

    fileFilter(req: Request, file: IFile, callback: Function) {
      if (validation.length && !validation.includes(file.mimetype)) {
        return callback(new BadRequestException('Invalid File Format'));
      }
      return callback(null, true);
    },
    limits: { fileSize: fileSize * 1024 * 1024 },
  };
};
