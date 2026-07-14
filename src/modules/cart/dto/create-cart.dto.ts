import { IsInt, IsMongoId } from 'class-validator';
import { Types } from 'mongoose';
import { ICartProduct, IProduct } from 'src/common/interface';

export class CreateCartDto implements ICartProduct {
  @IsMongoId()
  productId!: Types.ObjectId | IProduct;
  @IsInt()
  quantity!: number;
}
