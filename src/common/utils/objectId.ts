import { Types } from 'mongoose';

export const toObjectId = (id: string): Types.ObjectId =>
  Types.ObjectId.createFromHexString(id);
