import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PromoUsage, PromoUsageDocument } from '../schemas/promo-usage.schema';

@Injectable()
export class PromoUsageService {
  constructor(
    @InjectModel(PromoUsage.name)
    private readonly promoUsageModel: Model<PromoUsageDocument>,
  ) {}

  async countTotalByPromocode(promocodeId: Types.ObjectId): Promise<number> {
    return this.promoUsageModel.countDocuments({ promocodeId }).exec();
  }

  async countByPromocodeAndUser(
    promocodeId: Types.ObjectId,
    userId: Types.ObjectId,
  ): Promise<number> {
    return this.promoUsageModel
      .countDocuments({ promocodeId, userId })
      .exec();
  }

  async recordUsage(params: {
    userId: Types.ObjectId;
    orderId: Types.ObjectId;
    promocodeId: Types.ObjectId;
    discountAmount: number;
  }): Promise<PromoUsageDocument> {
    const { userId, orderId, promocodeId, discountAmount } = params;
    return this.promoUsageModel.create({
      userId,
      orderId,
      promocodeId,
      discountAmount,
    });
  }

  async findAll(): Promise<PromoUsageDocument[]> {
    return this.promoUsageModel.find().exec();
  }
}
