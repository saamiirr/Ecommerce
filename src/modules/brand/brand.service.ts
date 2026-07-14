import { toObjectId } from './../../common/utils/objectId';
import { BrandRepository } from './../../common/repository/brand.repository';
import { S3Service } from './../../common/service/s3.service';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto, UpdateBrandParamsDto } from './dto/update-brand.dto';
import { HUserDocument } from 'src/common/model';
import { IBrand, IFile } from 'src/common/interface';

@Injectable()
export class BrandService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly brandRepository: BrandRepository,
  ) {}

  async create(
    { name }: CreateBrandDto,
    user: HUserDocument,
    file: IFile,
  ): Promise<IBrand> {
    const checkDuplicated = await this.brandRepository.findOne({
      filter: { name, paranoid: false },
    });

    if (checkDuplicated) {
      throw new ConflictException('Brand already exist');
    }

    const image = await this.s3Service.uploadAsset({ file, path: 'Brands' });

    const brand = await this.brandRepository.createOne({
      data: {
        name,
        image,
        createdBy: user._id,
      },
    });

    if (!brand) {
      await this.s3Service.deleteAsset({ Key: image });
      throw new BadRequestException('Fail to create brand');
    }
    return brand.toJSON();
  }

  async update(
    { brandId }: UpdateBrandParamsDto,
    { name }: UpdateBrandDto,
    user: HUserDocument,
    file?: IFile,
  ): Promise<IBrand> {
    brandId = toObjectId(brandId as string);
    console.log({ brandId });
    const brand = await this.brandRepository.findOne({
      filter: { _id: brandId },
    });

    if (!brand) throw new NotFoundException('Fail to find matching brand');

    if (name) {
      if (
        await this.brandRepository.findOne({
          filter: { name, _id: { $ne: brandId }, paranoid: false },
        })
      ) {
        throw new ConflictException('brand with the same name already exists');
      }

      brand.name = name;
    }

    let oldImage!: string;
    if (file) {
      oldImage = brand.image;
      brand.image = await this.s3Service.uploadAsset({ file, path: 'Brands' });
    }

    brand.updatedBy = user._id;
    await brand.save();
    if (oldImage) {
      await this.s3Service.deleteAsset({ Key: oldImage });
    }
    return brand.toJSON();
  }

  findAll() {
    return `This action returns all brand`;
  }

  findOne(id: number) {
    return `This action returns a #${id} brand`;
  }

  remove(id: number) {
    return `This action removes a #${id} brand`;
  }
}
