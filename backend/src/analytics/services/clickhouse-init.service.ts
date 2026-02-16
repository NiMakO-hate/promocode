import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { ClickHouseClient } from '@clickhouse/client';
import { CLICKHOUSE_CLIENT } from '../providers/clickhouse.provider';

@Injectable()
export class ClickHouseInitService implements OnModuleInit {
  private readonly logger = new Logger(ClickHouseInitService.name);

  constructor(
    @Inject(CLICKHOUSE_CLIENT) private readonly clickhouse: ClickHouseClient,
  ) {}

  async onModuleInit() {
    await this.initTables();
  }

  private async initTables() {
    try {
      await this.clickhouse.command({
        query: `
          CREATE TABLE IF NOT EXISTS promo_usage_events
          (
            id String,
            userId String,
            orderId String,
            promocodeId String,
            promocodeCode String,
            discountAmount Float64,
            orderAmount Float64,
            createdAt DateTime
          )
          ENGINE = MergeTree()
          ORDER BY (createdAt, promocodeId)
          PARTITION BY toYYYYMM(createdAt)
        `,
      });

      this.logger.log('ClickHouse table promo_usage_events initialized');
    } catch (error) {
      this.logger.error('Failed to initialize ClickHouse tables:', error);
    }
  }
}
