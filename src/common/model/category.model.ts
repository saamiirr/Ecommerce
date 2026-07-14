import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IBrand, ICategory, IUser } from '../interface';
import { HydratedDocument, Types } from 'mongoose';

import { generateSlug } from '../utils';

export type HCategoryDocument = HydratedDocument<ICategory>;
@Schema({
  timestamps: true,
  toObject: { virtuals: true },
  toJSON: { virtuals: true },
  strict: true,
  strictQuery: true,
})
export class Category implements ICategory {
  @Prop({
    type: String,
    required: true,
    unique: true,
    minLength: 2,
    maxLength: 50,
  })
  name!: string;

  @Prop({ type: String })
  slug!: string;

  @Prop({ type: String })
  image!: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy!: IUser | Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  updatedBy?: Types.ObjectId | IUser | undefined;

  @Prop([{ type: Types.ObjectId, ref: 'Brand' }])
  brandIds?: Types.ObjectId[] | IBrand[] | undefined;

  @Prop({ type: Date })
  deletedAt?: Date;
  @Prop({ type: Date })
  restoredAt?: Date;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

// export const CategoryModel = MongooseModule.forFeature([{ name: Category.name, schema: CategorySchema }]);
export const CategoryModel = MongooseModule.forFeatureAsync([
  {
    name: Category.name,
    useFactory: () => {
      CategorySchema.pre(['findOne', 'find'], function () {
        const query = this.getQuery();

        if (query.paranoid === false) {
          this.setQuery({ ...query });
        } else {
          this.setQuery({ ...query, deletedAt: { $exists: false } });
        }
      });

      CategorySchema.pre(['updateOne', 'findOneAndUpdate'], function () {
        const query = this.getQuery();

        const update = this.getUpdate() as HydratedDocument<ICategory>;
        if (update.deletedAt) {
          this.setUpdate({ ...update, $unset: { restoredAt: 1 } });
        }

        if (update.restoredAt) {
          this.setUpdate({ ...update, $unset: { deletedAt: 1 } });
          this.setQuery({ ...query, deletedAt: { $exists: true } });
        }

        console.log(update);

        if (query.paranoid === false) {
          this.setQuery({ ...query });
        } else {
          this.setQuery({ deletedAt: { $exists: false }, ...query });
        }
      });

      CategorySchema.pre(['deleteOne', 'findOneAndDelete'], function () {
        const query = this.getQuery();

        console.log(query);
        if (query.force === true) {
          this.setQuery({ ...query });
        } else {
          this.setQuery({ deletedAt: { $exists: true }, ...query });
        }
      });

      CategorySchema.pre(
        'save',
        function (this: HydratedDocument<ICategory> & { wasNew: boolean }) {
          this.wasNew = this.isNew;

          if (this.isModified('name')) {
            this.slug = generateSlug(this.name);
          }
        },
      );

      return CategorySchema;
    },
  },
]);
