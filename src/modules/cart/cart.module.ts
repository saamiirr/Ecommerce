import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { CartModel, ProductModel } from 'src/common/model';
import { CartRepository, ProductRepository } from 'src/common/repository';
import { CacheService } from 'src/common/service';

@Module({
  imports: [CartModel, ProductModel],
  controllers: [CartController],
  providers: [CartService, CartRepository, ProductRepository, CacheService],
})
export class CartModule {}
