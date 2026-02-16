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
  type PromocodeStats,
  type AnalyticsFilter,
} from '../api/analytics';

export const AnalyticsPromocodes = () => {
  const [data, setData] = useState<PromocodeStats[]>([]);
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

      const response = await analyticsApi.getPromocodeStats(filter);
      setData(response.data.data);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns: MRT_ColumnDef<PromocodeStats>[] = useMemo(
    () => [
      {
        accessorKey: 'promocodeCode',
        header: 'Код',
      },
      {
        accessorKey: 'usageCount',
        header: 'Использований',
        enableSorting: true,
      },
      {
        accessorKey: 'uniqueUsers',
        header: 'Уникальных пользователей',
        enableSorting: true,
      },
      {
        accessorKey: 'totalRevenue',
        header: 'Выручка',
        enableSorting: true,
        Cell: ({ cell }) => `${Number(cell.getValue()).toFixed(2)} ₽`,
      },
    ],
    [],
  );

  return (
    <Layout>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h4" gutterBottom>
          Аналитика: Промокоды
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
