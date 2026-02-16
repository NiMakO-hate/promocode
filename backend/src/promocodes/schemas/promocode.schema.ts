import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PromocodeDocument = Promocode & Document;

@Schema({ timestamps: true })
export class Promocode {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code!: string;

  @Prop({ required: true, min: 0, max: 100 })
  discountPercent!: number;

  @Prop({ required: true, min: 0 })
  totalLimit!: number;

  @Prop({ required: true, min: 0 })
  perUserLimit!: number;

  @Prop()
  startsAt?: Date;

  @Prop()
  endsAt?: Date;

  @Prop({ default: true })
  isActive!: boolean;
}

export const PromocodeSchema = SchemaFactory.createForClass(Promocode);

