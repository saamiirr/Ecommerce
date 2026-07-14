import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import {
  UpdateProductDto,
  UpdateProductParamsDto,
} from './dto/update-product.dto';
import { S3Service } from 'src/common/service';
import {
  BrandRepository,
  CategoryRepository,
  ProductRepository,
} from 'src/common/repository';
import { HUserDocument } from 'src/common/model';
import { IFile, IPaginate, IProduct } from 'src/common/interface';
import { generateSlug, toObjectId } from 'src/common/utils';
import { randomUUID } from 'node:crypto';
import { PaginateDto } from 'src/common/dto';

@Injectable()
export class ProductService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly brandRepository: BrandRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  async create(
    {
      brandId,
      categoryId,
      description,
      name,
      originalPrice,
      salePrice,
      stock,
      discountPercent = 0,
    }: CreateProductDto,
    user: HUserDocument,
    files: { image: IFile[]; gallery?: IFile[] },
  ): Promise<IProduct> {
    brandId = toObjectId(brandId as unknown as string);
    categoryId = toObjectId(categoryId as unknown as string);

    const category = await this.categoryRepository.findOne({
      filter: { _id: categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');

    const brand = await this.brandRepository.findOne({
      filter: { _id: brandId },
    });
    if (!brand) throw new NotFoundException('Brand not found');

    const finalPrice = Number(
      (salePrice - salePrice * (discountPercent / 100)).toFixed(2),
    );

    const productId: string = randomUUID().slice(0, 6);
    const image = await this.s3Service.uploadAsset({
      file: files.image[0],
      path: `Products/${productId}`,
    });

    let gallery!: string[];
    if (files.gallery?.length) {
      gallery = await this.s3Service.uploadAssets({
        files: files.gallery,
        path: `Products/${productId}/gallery`,
      });
    }

    const product = await this.productRepository.createOne({
      data: {
        brandId,
        categoryId,
        description,
        name,
        originalPrice,
        salePrice,
        stock,
        discountPercent,
        productId,
        image,
        gallery,
        createdBy: user._id,
        finalPrice,
      },
    });

    if (!product) {
      await this.s3Service.deleteFolderByPrefix({
        prefix: `Products/${productId}`,
      });

      throw new BadRequestException('Fail to create product');
    }

    return product.toJSON();
  }

  private async deleteAttachments(gallery: string[] = [], image?: string) {
    const Keys: { Key: string }[] = [];

    if (image) {
      Keys.push({ Key: image });
    }

    if (gallery) {
      Keys.push(
        ...gallery.map((ele) => {
          return { Key: ele };
        }),
      );
    }
    await this.s3Service.deleteAssets({
      Keys,
    });
  }

  async update(
    { productId }: UpdateProductParamsDto,
    {
      brandId,
      categoryId,
      description,
      name,
      originalPrice,
      salePrice,
      stock,
      discountPercent,
      removeGallery = [],
    }: UpdateProductDto,
    user: HUserDocument,
    files?: { image?: IFile[]; gallery?: IFile[] },
  ): Promise<IProduct> {
    console.log(removeGallery);
    const product = await this.productRepository.findOne({
      filter: {
        _id: productId,
      },
    });
    if (!product) throw new NotFoundException('Product not found');

    if (brandId) {
      brandId = toObjectId(brandId as unknown as string);
      const brand = await this.brandRepository.findOne({
        filter: { _id: brandId },
      });
      if (!brand) throw new NotFoundException('Brand not found');
    }

    if (categoryId) {
      categoryId = toObjectId(categoryId as unknown as string);

      const category = await this.categoryRepository.findOne({
        filter: { _id: categoryId },
      });
      if (!category) throw new NotFoundException('Category not found');
    }

    let finalPrice: number = product.finalPrice;
    if (originalPrice || discountPercent || salePrice) {
      originalPrice ??= product.originalPrice;
      discountPercent ??= product.discountPercent;
      salePrice ??= product.salePrice;

      if (salePrice < originalPrice)
        throw new BadRequestException(
          'Sale Price Cannot be lower than original price',
        );
      finalPrice = Number(
        (salePrice - salePrice * (discountPercent / 100)).toFixed(2),
      );
    }

    let image: string = product.image;

    if (files?.image?.length) {
      image = await this.s3Service.uploadAsset({
        file: files.image[0],
        path: `Products/${product.productId}`,
      });
    }

    let gellery: string[] = [];

    if (files?.gallery?.length) {
      gellery = await this.s3Service.uploadAssets({
        files: files.gallery,
        path: `Products/${product.productId}/gallery`,
      });
    }

    const uProduct = await this.productRepository.findOneAndUpdate({
      filter: { _id: productId },
      update: [
        {
          $set: {
            ...(name ? { name, slug: generateSlug(name) } : {}),
            ...(description ? { description } : {}),
            ...(brandId ? { brandId } : {}),
            ...(categoryId ? { categoryId } : {}),
            originalPrice,
            salePrice,
            discountPercent,
            finalPrice,
            ...(stock ? { stock } : {}),
            image,
            gallery: {
              $setUnion: [
                {
                  $setDifference: ['$gallery', removeGallery],
                },
                gellery,
              ],
            },
            updatedBy: user._id,
          },
        },
      ],
    });

    if (!uProduct) {
      await this.deleteAttachments(
        gellery,
        files?.image?.length ? image : undefined,
      );
      throw new BadRequestException('Fail to update product');
    }

    await this.deleteAttachments(
      removeGallery,
      files?.image?.length ? image : undefined,
    );

    return uProduct.toJSON();
  }

  async findAll({
    page,
    size,
    search,
  }: PaginateDto): Promise<IPaginate<IProduct>> {
    const result = await this.productRepository.paginate({
      page,
      size,
      filter: {
        ...(search
          ? {
              $or: [
                { name: { $regex: search, $options: 'i' } },
                { slug: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
              ],
            }
          : {}),
      },
      options: {
        populate: [{ path: 'createdBy' }],
      },
    });
    return result;
  }

  findOne(id: number) {
    return `This action returns a #${id} product`;
  }

  remove(id: number) {
    return `This action removes a #${id} product`;
  }
}
