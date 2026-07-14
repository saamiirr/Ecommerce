import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import {
  CartModel,
  CouponModel,
  OrderModel,
  ProductModel,
} from 'src/common/model';
import { OrderRepository } from 'src/common/repository/order.repository';
import {
  CartRepository,
  CouponRepository,
  ProductRepository,
} from 'src/common/repository';
import { CartService } from '../cart/cart.service';
import { PaymentService } from 'src/common/service';
import { RealtimeGateWay } from '../realtime/realtime.gateway';

@Module({
  imports: [OrderModel, ProductModel, CartModel, CouponModel],
  controllers: [OrderController],
  providers: [
    RealtimeGateWay,
    OrderService,
    OrderRepository,
    ProductRepository,
    CartRepository,
    CouponRepository,
    CartService,
    PaymentService,
  ],
})
export class OrderModule {}
