import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { RemoveItemsFromCart } from './dto/update-cart.dto';
import { CustomCacheInterceptor } from 'src/common/interceptor';
import { AuthenticationGuard } from 'src/common/guard';
import { personalCache, ttl, User } from 'src/common/decorator';
import { type HUserDocument } from 'src/common/model';
import { ICart } from 'src/common/interface';

@UseGuards(AuthenticationGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  async create(
    @Body() createCartDto: CreateCartDto,
    @User() user: HUserDocument,
  ): Promise<ICart> {
    return await this.cartService.create(createCartDto, user);
  }

  @personalCache(true)
  @ttl(60)
  @UseInterceptors(CustomCacheInterceptor)
  @Get()
  async findOne(@User() user: HUserDocument) {
    return await this.cartService.findOne(user);
  }

  @Patch()
  async update(
    @User() user: HUserDocument,
    @Body() removeItemsFromCart: RemoveItemsFromCart,
  ) {
    return await this.cartService.update(user, removeItemsFromCart);
  }

  @Delete()
  async remove(@User() user: HUserDocument) {
    return await this.cartService.remove(user);
  }
}
