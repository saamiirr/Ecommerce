import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import {
  UpdateCategoryDto,
  UpdateCategoryParamsDto,
} from './dto/update-category.dto';
import { S3Service } from 'src/common/service';
import { BrandRepository, CategoryRepository } from 'src/common/repository';
import { HUserDocument } from 'src/common/model';
import { ICategory, IFile } from 'src/common/interface';
import { generateSlug, toObjectId } from 'src/common/utils';

@Injectable()
export class CategoryService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly brandRepository: BrandRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}
  async create(
    { name, brandIds = [] }: CreateCategoryDto,
    user: HUserDocument,
    file: IFile,
  ): Promise<ICategory> {
    brandIds = brandIds?.map((ele) => toObjectId(ele as string));
    const checkDuplicated = await this.categoryRepository.findOne({
      filter: { name, paranoid: false },
    });

    if (checkDuplicated) {
      throw new ConflictException('Category already exist');
    }

    if (
      brandIds?.length !=
      (await this.brandRepository.find({ filter: { _id: { $in: brandIds } } }))
        .length
    ) {
      throw new NotFoundException('Missing some or all of mentioned brands');
    }
    const image = await this.s3Service.uploadAsset({
      file,
      path: 'Categories',
    });

    const category = await this.categoryRepository.createOne({
      data: {
        name,
        image,
        brandIds,
        createdBy: user._id,
      },
    });

    if (!category) {
      await this.s3Service.deleteAsset({ Key: image });
      throw new BadRequestException('Fail to create Category');
    }
    return category.toJSON();
  }

  async update(
    { categoryId }: UpdateCategoryParamsDto,
    { name, brandIds = [], removeBrandIds = [] }: UpdateCategoryDto,
    user: HUserDocument,
    file?: IFile,
  ): Promise<ICategory> {
    categoryId = toObjectId(categoryId as string);
    brandIds = brandIds?.map((ele) => toObjectId(ele as string));

    if (name) {
      const checkDuplicated = await this.categoryRepository.findOne({
        filter: { name, _id: { $ne: categoryId }, paranoid: false },
      });

      if (checkDuplicated)
        throw new ConflictException('Category already exist');
    }
    if (
      brandIds?.length !=
      (await this.brandRepository.find({ filter: { _id: { $in: brandIds } } }))
        .length
    ) {
      throw new NotFoundException('Missing some or all of mentioned brands');
    }

    let image!: string;
    if (file) {
      image = await this.s3Service.uploadAsset({ file, path: 'Categories' });
    }

    const category = await this.categoryRepository.findOneAndUpdate({
      filter: { _id: categoryId },
      update: [
        {
          $set: {
            updatedBy: user._id,
            ...(name ? { name, slug: generateSlug(name) } : {}),
            ...(file ? { image } : {}),

            brandIds: {
              $setUnion: [
                {
                  $setDifference: [
                    '$brandIds',
                    removeBrandIds.map((ele) => toObjectId(ele)),
                  ],
                },
                brandIds,
              ],
            },
          },
        },
      ],
      options: { returnDocument: 'before' },
    });

    if (!category) {
      await this.s3Service.deleteAsset({ Key: image });
      throw new BadRequestException('Fail to update');
    }

    await this.s3Service.deleteAsset({ Key: category.image });

    category.image = image;
    return category.toJSON();
  }

  findAll() {
    return `This action returns all category`;
  }

  findOne(id: number) {
    return `This action returns a #${id} category`;
  }

  remove(id: number) {
    return `This action removes a #${id} category`;
  }
}
