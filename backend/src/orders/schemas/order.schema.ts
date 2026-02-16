import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrderDocument = Order & Document;

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;

  @Prop({ required: true, min: 0 })
  amount!: number;

  @Prop({ type: Types.ObjectId, ref: 'Promocode', required: false })
  promocodeId?: Types.ObjectId | null;

  @Prop({ required: true, min: 0 })
  discountAmount!: number;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

