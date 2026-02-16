import { useState, useEffect, useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  type MRT_PaginationState,
  type MRT_SortingState,
} from 'material-react-table';
import { Layout } from '../components/Layout';
import { DateRangePicker, type DateRange } from '../components/DateRangePicker';
import {
  analyticsApi,
  type PromoUsageHistoryItem,
  type AnalyticsFilter,
} from '../api/analytics';

export const PromoUsageHistory = () => {
  const [data, setData] = useState<PromoUsageHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState<MRT_PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<MRT_SortingState>([
    { id: 'createdAt', desc: true },
  ]);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: null,
    to: null,
    preset: 'last30days',
  });

  useEffect(() => {
    loadData();
  }, [dateRange, pagination, sorting]);

  const loadData = async () => {
    setLoading(true);
    try {
      const filter: AnalyticsFilter = {
        page: pagination.pageIndex + 1,
        pageSize: pagination.pageSize,
        dateFrom: dateRange.from?.toISOString(),
        dateTo: dateRange.to?.toISOString(),
      };

      if (sorting.length > 0) {
        filter.sortBy = sorting[0].id;
        filter.sortOrder = sorting[0].desc ? 'desc' : 'asc';
      }

      const response = await analyticsApi.getPromoUsageHistory(filter);
      setData(response.data.data);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to load usage history:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns: MRT_ColumnDef<PromoUsageHistoryItem>[] = useMemo(
    () => [
      {
        accessorKey: 'userId',
        header: 'ID пользователя',
      },
      {
        accessorKey: 'promocodeCode',
        header: 'Промокод',
      },
      {
        accessorKey: 'discountAmount',
        header: 'Сумма скидки',
        enableSorting: true,
        Cell: ({ cell }) => `${Number(cell.getValue()).toFixed(2)} ₽`,
      },
      {
        accessorKey: 'orderAmount',
        header: 'Сумма заказа',
        enableSorting: true,
        Cell: ({ cell }) => `${Number(cell.getValue()).toFixed(2)} ₽`,
      },
      {
        accessorKey: 'createdAt',
        header: 'Дата использования',
        enableSorting: true,
        Cell: ({ cell }) =>
          new Date(cell.getValue() as string).toLocaleString('ru-RU'),
      },
    ],
    [],
  );

  return (
    <Layout>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h4" gutterBottom>
          История использований промокодов
        </Typography>
        <DateRangePicker value={dateRange} onChange={setDateRange} />
      </Box>

      <MaterialReactTable
        columns={columns}
        data={data}
        state={{
          isLoading: loading,
          pagination,
          sorting,
        }}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
        manualPagination
        manualSorting
        rowCount={total}
        enableColumnFilters={false}
        enableGlobalFilter={false}
      />
    </Layout>
  );
};
