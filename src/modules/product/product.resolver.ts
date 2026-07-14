import { Args, Query, Resolver } from '@nestjs/graphql';
import { ProductService } from './product.service';
import {
  PaginateProductResponse,
  SayHiResponse,
} from './entities/product.entity';
import { SayHiInputsDto } from './dto/create-product.dto';
import { Auth, User } from 'src/common/decorator';
import { RoleEnum } from 'src/common/enum';
import type { HUserDocument } from 'src/common/model';
import { PaginateGQLDto } from 'src/common/dto';
import { IPaginate, IProduct } from 'src/common/interface';
import { UseInterceptors } from '@nestjs/common';
import { CustomCacheInterceptor } from 'src/common/interceptor';

@Resolver()
export class ProductResolver {
  constructor(private readonly productService: ProductService) {}

  @UseInterceptors(CustomCacheInterceptor)
  @Query(() => PaginateProductResponse)
  async allProducts(
    @Args() args: PaginateGQLDto,
  ): Promise<IPaginate<IProduct>> {
    const result = await this.productService.findAll(args);

    return result;
  }

  @Auth([RoleEnum.ADMIN])
  @Query(() => SayHiResponse, {
    description: 'First API',
    nullable: false,
  })
  sayHi(
    // @Args('data', { type: () => SayHiInputsDto, nullable: true })
    @Args({ type: () => SayHiInputsDto, nullable: true }) data: SayHiInputsDto,
    @User() user: HUserDocument,
  ): {
    message: string;
    age?: number;
  } {
    console.log(user);
    return { message: data?.name ?? 'Hi', age: data?.age };
  }
}
