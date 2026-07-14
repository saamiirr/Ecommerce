import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto, OrderparamsDto } from './dto/create-order.dto';
import {
  CheckoutOrderDto,
  CheckoutOrderparamsDto,
} from './dto/update-order.dto';
import { Auth, User } from 'src/common/decorator';
import { RoleEnum } from 'src/common/enum';
import type { HUserDocument } from 'src/common/model';
import { IOrder } from 'src/common/interface';
import type { Request } from 'express';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Auth([RoleEnum.USER])
  @Post()
  async create(
    @Body() createOrderDto: CreateOrderDto,
    @User() user: HUserDocument,
  ): Promise<IOrder> {
    return await this.orderService.create(createOrderDto, user);
  }

  @Auth([RoleEnum.ADMIN])
  @Patch(':orderId/confirm')
  async confirm(
    @Param() orderparamsDto: OrderparamsDto,
    @User() user: HUserDocument,
  ): Promise<IOrder> {
    return await this.orderService.confirm(orderparamsDto, user);
  }

  @Auth([RoleEnum.ADMIN])
  @Patch(':orderId/cancel')
  async cancel(
    @Param() orderparamsDto: OrderparamsDto,
    @User() user: HUserDocument,
  ): Promise<IOrder> {
    return await this.orderService.cancel(orderparamsDto, user);
  }

  @Auth([RoleEnum.USER])
  @Post(':orderId/checkout')
  async checkout(
    @Param() checkoutOrderparamsDto: CheckoutOrderparamsDto,
    @Body() body: CheckoutOrderDto,
    @User() user: HUserDocument,
  ): Promise<any> {
    return await this.orderService.checkout(checkoutOrderparamsDto, body, user);
  }

  @Post('webhook')
  async webhook(@Req() req: Request): Promise<any> {
    return await this.orderService.webhook(req);
  }

  @Get()
  findAll() {
    return this.orderService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orderService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.orderService.remove(+id);
  }
}
