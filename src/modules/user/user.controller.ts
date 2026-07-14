import {
  Controller,
  Get,
  ParseFilePipe,
  Patch,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import { Auth, User } from 'src/common/decorator';
import { RoleEnum } from 'src/common/enum';
import { type HUserDocument } from 'src/common/model';
import type { Request } from 'express';
import type { IFile, IUser } from 'src/common/interface';
import { FileInterceptor } from '@nestjs/platform-express';
import { cloudMulter, fileFieldValidation } from 'src/common/utils';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Auth([RoleEnum.USER])
  @Get()
  profile(@Req() req: Request, @User() user: HUserDocument): IUser {
    return user;
  }

  @UseInterceptors(
    FileInterceptor(
      'attachment',
      cloudMulter({ validation: fileFieldValidation.image }),
    ),
  )
  @Auth([RoleEnum.USER])
  @Patch('profile-image')
  async profileImage(
    @UploadedFile(ParseFilePipe) file: IFile,
    @Req() req: Request,
    @User() user: HUserDocument,
  ): Promise<IUser> {
    return await this.userService.profileImage(file, user);
  }
}
