import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument } from '../schemas/order.schema';
import { ApplyPromocodeDto } from '../dto/apply-promocode.dto';
import { PromocodesService } from '../../promocodes/services/promocodes.service';
import { PromoUsageService } from '../../promo-usage/services/promo-usage.service';
import { AnalyticsService } from '../../analytics/services/analytics.service';
import { RedisService } from '../../redis/services/redis.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,
    private readonly promocodesService: PromocodesService,
    private readonly promoUsageService: PromoUsageService,
    private readonly analyticsService: AnalyticsService,
    private readonly redisService: RedisService,
  ) {}

  async applyPromocodeForUser(
    userId: string,
    dto: ApplyPromocodeDto,
  ): Promise<OrderDocument> {
    const userObjectId = new Types.ObjectId(userId);
    const lockKey = `promocode:${dto.promocodeCode.toUpperCase()}:${userId}`;

    const lockAcquired = await this.redisService.acquireLock(lockKey, 10);
    if (!lockAcquired) {
      throw new BadRequestException(
        'Another request is processing this promocode. Please try again.',
      );
    }

    try {
      const promocode = await this.promocodesService.findByCode(
        dto.promocodeCode.toUpperCase(),
      );
      if (!promocode || !promocode.isActive) {
        throw new NotFoundException('Promocode not found or inactive');
      }

      const now = new Date();
      if (promocode.startsAt && now < promocode.startsAt) {
        throw new BadRequestException('Promocode is not started yet');
      }
      if (promocode.endsAt && now > promocode.endsAt) {
        throw new BadRequestException('Promocode has expired');
      }

      const totalUsed = await this.promoUsageService.countTotalByPromocode(
        promocode._id,
      );
      if (totalUsed >= promocode.totalLimit) {
        throw new BadRequestException('Promocode total usage limit reached');
      }

      const usedByUser = await this.promoUsageService.countByPromocodeAndUser(
        promocode._id,
        userObjectId,
      );
      if (usedByUser >= promocode.perUserLimit) {
        throw new BadRequestException('Promocode per-user usage limit reached');
      }

      const discountAmount =
        (dto.amount * promocode.discountPercent) / 100;

      const order = await this.orderModel.create({
        userId: userObjectId,
        amount: dto.amount,
        promocodeId: promocode._id,
        discountAmount,
      });

      await this.promoUsageService.recordUsage({
        userId: userObjectId,
        orderId: order._id,
        promocodeId: promocode._id,
        discountAmount,
      });

      await this.analyticsService.recordPromoUsage({
        id: String(order._id),
        userId: String(userObjectId),
        orderId: String(order._id),
        promocodeId: String(promocode._id),
        promocodeCode: promocode.code,
        discountAmount,
        orderAmount: dto.amount,
        createdAt: new Date(),
      });

      return order;
    } finally {
      await this.redisService.releaseLock(lockKey);
    }
  }

  async findAll(): Promise<OrderDocument[]> {
    return this.orderModel.find().exec();
  }

  async findForUser(userId: string): Promise<OrderDocument[]> {
    const userObjectId = new Types.ObjectId(userId);
    return this.orderModel.find({ userId: userObjectId }).exec();
  }
}
