import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { BrandModel, CategoryModel, ProductModel } from 'src/common/model';
import {
  BrandRepository,
  CategoryRepository,
  ProductRepository,
} from 'src/common/repository';
import { S3Service } from 'src/common/service';
import { ProductResolver } from './product.resolver';

@Module({
  imports: [ProductModel, CategoryModel, BrandModel],
  controllers: [ProductController],
  providers: [
    ProductService,
    ProductRepository,
    BrandRepository,
    CategoryRepository,
    S3Service,
    ProductResolver,
  ],
})
export class ProductModule {}
