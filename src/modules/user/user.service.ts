import { Injectable } from '@nestjs/common';
import { IFile, IUser } from 'src/common/interface';
import { HUserDocument } from 'src/common/model';
import { S3Service } from 'src/common/service';

@Injectable()
export class UserService {
  constructor(private readonly s3Service: S3Service) {}

  profile() {
    return { id: 1, username: 'Samir', age: 26 };
  }

  async profileImage(file: IFile, user: HUserDocument): Promise<IUser> {
    const oldImage = user.profilePicture;
    user.profilePicture = await this.s3Service.uploadAsset({
      file,
      path: `Users/${user._id.toString()}`,
    });

    await user.save();

    if (oldImage) {
      await this.s3Service.deleteAsset({ Key: oldImage });
    }

    return user.toJSON();
  }
}
