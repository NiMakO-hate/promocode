import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AnalyticsService } from './services/analytics.service';
import { AnalyticsController } from './controllers/analytics.controller';
import { clickhouseProvider, CLICKHOUSE_CLIENT } from './providers/clickhouse.provider';
import { ClickHouseInitService } from './services/clickhouse-init.service';

@Module({
  imports: [ConfigModule],
  providers: [clickhouseProvider, AnalyticsService, ClickHouseInitService],
  controllers: [AnalyticsController],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
