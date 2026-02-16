import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrdersService } from './services/orders.service';
import { OrdersController } from './controllers/orders.controller';
import { Order, OrderSchema } from './schemas/order.schema';
import { PromocodesModule } from '../promocodes/promocodes.module';
import { PromoUsageModule } from '../promo-usage/promo-usage.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Order.name, schema: OrderSchema }]),
    PromocodesModule,
    PromoUsageModule,
    AnalyticsModule,
    RedisModule,
  ],
  providers: [OrdersService],
  controllers: [OrdersController],
})
export class OrdersModule {}
