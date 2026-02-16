import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PromoUsageService } from './services/promo-usage.service';
import { PromoUsageController } from './controllers/promo-usage.controller';
import { PromoUsage, PromoUsageSchema } from './schemas/promo-usage.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PromoUsage.name, schema: PromoUsageSchema },
    ]),
  ],
  providers: [PromoUsageService],
  controllers: [PromoUsageController],
  exports: [PromoUsageService],
})
export class PromoUsageModule {}
