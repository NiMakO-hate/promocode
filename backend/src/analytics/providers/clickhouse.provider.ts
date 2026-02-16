import { Provider } from '@nestjs/common';
import { createClient, ClickHouseClient } from '@clickhouse/client';
import { ConfigService } from '@nestjs/config';

export const CLICKHOUSE_CLIENT = 'CLICKHOUSE_CLIENT';

export const clickhouseProvider: Provider = {
  provide: CLICKHOUSE_CLIENT,
  useFactory: (configService: ConfigService): ClickHouseClient => {
    return createClient({
      host: configService.getOrThrow<string>('CLICKHOUSE_HOST'),
      database: configService.get<string>('CLICKHOUSE_DATABASE', 'promo_analytics'),
      username: configService.get<string>('CLICKHOUSE_USER', 'default'),
      password: configService.get<string>('CLICKHOUSE_PASSWORD', ''),
    });
  },
  inject: [ConfigService],
};
