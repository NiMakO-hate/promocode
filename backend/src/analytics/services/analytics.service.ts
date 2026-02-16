import { Injectable, Inject } from '@nestjs/common';
import { ClickHouseClient } from '@clickhouse/client';
import { CLICKHOUSE_CLIENT } from '../providers/clickhouse.provider';
import { AnalyticsFilterDto } from '../dto/analytics-filter.dto';

export interface PromoUsageEvent {
  id: string;
  userId: string;
  orderId: string;
  promocodeId: string;
  promocodeCode: string;
  discountAmount: number;
  orderAmount: number;
  createdAt: Date;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @Inject(CLICKHOUSE_CLIENT) private readonly clickhouse: ClickHouseClient,
  ) {}

  async recordPromoUsage(event: PromoUsageEvent): Promise<void> {
    await this.clickhouse.insert({
      table: 'promo_usage_events',
      values: [
        {
          id: event.id,
          userId: event.userId,
          orderId: event.orderId,
          promocodeId: event.promocodeId,
          promocodeCode: event.promocodeCode,
          discountAmount: event.discountAmount,
          orderAmount: event.orderAmount,
          createdAt: event.createdAt.toISOString().replace('T', ' ').slice(0, 19),
        },
      ],
      format: 'JSONEachRow',
    });
  }

  async getUserStats(filter: AnalyticsFilterDto) {
    const dateFilter = this.buildDateFilter(filter);
    const offset = ((filter.page || 1) - 1) * (filter.pageSize || 10);
    const limit = filter.pageSize || 10;
    const sortBy = this.sanitizeSortBy(filter.sortBy || 'totalAmount');
    const sortOrder = filter.sortOrder === 'asc' ? 'ASC' : 'DESC';

    const query = `
      SELECT 
        userId,
        count(*) as ordersCount,
        sum(orderAmount) as totalAmount,
        count(DISTINCT promocodeId) as promocodesUsed
      FROM promo_usage_events
      WHERE 1=1 ${dateFilter}
      GROUP BY userId
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT ${limit} OFFSET ${offset}
    `;

    const result = await this.clickhouse.query({ query, format: 'JSONEachRow' });
    const data = await result.json();

    const countQuery = `
      SELECT count(DISTINCT userId) as total
      FROM promo_usage_events
      WHERE 1=1 ${dateFilter}
    `;
    const countResult = await this.clickhouse.query({
      query: countQuery,
      format: 'JSONEachRow',
    });
    const countData = (await countResult.json()) as Array<{ total: number }>;
    const total = countData[0]?.total ?? 0;

    return {
      data,
      total,
      page: filter.page || 1,
      pageSize: filter.pageSize || 10,
    };
  }

  async getPromocodeStats(filter: AnalyticsFilterDto) {
    const dateFilter = this.buildDateFilter(filter);
    const offset = ((filter.page || 1) - 1) * (filter.pageSize || 10);
    const limit = filter.pageSize || 10;
    const sortBy = this.sanitizeSortBy(filter.sortBy || 'usageCount');
    const sortOrder = filter.sortOrder === 'asc' ? 'ASC' : 'DESC';

    const query = `
      SELECT 
        promocodeId,
        promocodeCode,
        count(*) as usageCount,
        count(DISTINCT userId) as uniqueUsers,
        sum(orderAmount) as totalRevenue
      FROM promo_usage_events
      WHERE 1=1 ${dateFilter}
      GROUP BY promocodeId, promocodeCode
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT ${limit} OFFSET ${offset}
    `;

    const result = await this.clickhouse.query({ query, format: 'JSONEachRow' });
    const data = await result.json();

    const countQuery = `
      SELECT count(DISTINCT promocodeId) as total
      FROM promo_usage_events
      WHERE 1=1 ${dateFilter}
    `;
    const countResult = await this.clickhouse.query({
      query: countQuery,
      format: 'JSONEachRow',
    });
    const countData = (await countResult.json()) as Array<{ total: number }>;
    const total = countData[0]?.total ?? 0;

    return {
      data,
      total,
      page: filter.page || 1,
      pageSize: filter.pageSize || 10,
    };
  }

  async getPromoUsageHistory(filter: AnalyticsFilterDto) {
    const dateFilter = this.buildDateFilter(filter);
    const offset = ((filter.page || 1) - 1) * (filter.pageSize || 10);
    const limit = filter.pageSize || 10;
    const sortBy = this.sanitizeSortBy(filter.sortBy || 'createdAt');
    const sortOrder = filter.sortOrder === 'asc' ? 'ASC' : 'DESC';

    const query = `
      SELECT 
        id,
        userId,
        orderId,
        promocodeId,
        promocodeCode,
        discountAmount,
        orderAmount,
        createdAt
      FROM promo_usage_events
      WHERE 1=1 ${dateFilter}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT ${limit} OFFSET ${offset}
    `;

    const result = await this.clickhouse.query({ query, format: 'JSONEachRow' });
    const data = await result.json();

    const countQuery = `
      SELECT count(*) as total
      FROM promo_usage_events
      WHERE 1=1 ${dateFilter}
    `;
    const countResult = await this.clickhouse.query({
      query: countQuery,
      format: 'JSONEachRow',
    });
    const countData = (await countResult.json()) as Array<{ total: number }>;
    const total = countData[0]?.total ?? 0;

    return {
      data,
      total,
      page: filter.page || 1,
      pageSize: filter.pageSize || 10,
    };
  }

  private sanitizeSortBy(sortBy: string): string {
    const allowedFields = [
      'ordersCount',
      'totalAmount',
      'promocodesUsed',
      'usageCount',
      'uniqueUsers',
      'totalRevenue',
      'createdAt',
    ];
    return allowedFields.includes(sortBy) ? sortBy : 'createdAt';
  }

  private buildDateFilter(filter: AnalyticsFilterDto): string {
    let conditions = '';
    if (filter.dateFrom) {
      const dateFrom = filter.dateFrom.replace('T', ' ').slice(0, 19);
      conditions += ` AND createdAt >= '${dateFrom}'`;
    }
    if (filter.dateTo) {
      const dateTo = filter.dateTo.replace('T', ' ').slice(0, 19);
      conditions += ` AND createdAt <= '${dateTo}'`;
    }
    return conditions;
  }
}
