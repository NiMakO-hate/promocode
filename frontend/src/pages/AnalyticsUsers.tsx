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
import { analyticsApi, type UserStats, type AnalyticsFilter } from '../api/analytics';

export const AnalyticsUsers = () => {
  const [data, setData] = useState<UserStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState<MRT_PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<MRT_SortingState>([]);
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

      const response = await analyticsApi.getUserStats(filter);
      setData(response.data.data);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns: MRT_ColumnDef<UserStats>[] = useMemo(
    () => [
      {
        accessorKey: 'userId',
        header: 'ID пользователя',
      },
      {
        accessorKey: 'ordersCount',
        header: 'Количество заказов',
        enableSorting: true,
      },
      {
        accessorKey: 'totalAmount',
        header: 'Общая сумма',
        enableSorting: true,
        Cell: ({ cell }) => `${Number(cell.getValue()).toFixed(2)} ₽`,
      },
      {
        accessorKey: 'promocodesUsed',
        header: 'Использовано промокодов',
        enableSorting: true,
      },
    ],
    [],
  );

  return (
    <Layout>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h4" gutterBottom>
          Аналитика: Пользователи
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
