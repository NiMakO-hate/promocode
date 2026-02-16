import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { MaterialReactTable, type MRT_ColumnDef } from 'material-react-table';
import { Layout } from '../components/Layout';
import { ordersApi, type Order, type ApplyPromocodeDto } from '../api/orders';

export const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<ApplyPromocodeDto>({
    amount: 0,
    promocodeCode: '',
  });

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await ordersApi.getMy();
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPromocode = async () => {
    try {
      await ordersApi.applyPromocode(formData);
      setDialogOpen(false);
      setFormData({ amount: 0, promocodeCode: '' });
      loadOrders();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Ошибка применения промокода');
    }
  };

  const columns: MRT_ColumnDef<Order>[] = [
    {
      accessorKey: 'amount',
      header: 'Сумма',
      Cell: ({ cell }) => `${cell.getValue()} ₽`,
    },
    {
      accessorKey: 'discountAmount',
      header: 'Скидка',
      Cell: ({ cell }) => `${cell.getValue()} ₽`,
    },
    {
      accessorKey: 'promocodeId',
      header: 'Промокод',
      Cell: ({ cell }) => (cell.getValue() ? 'Применён' : '-'),
    },
    {
      accessorKey: 'createdAt',
      header: 'Дата создания',
      Cell: ({ cell }) => new Date(cell.getValue() as string).toLocaleString('ru-RU'),
    },
  ];

  return (
    <Layout>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">Мои заказы</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>
          Применить промокод
        </Button>
      </Box>

      <MaterialReactTable columns={columns} data={orders} state={{ isLoading: loading }} />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Применить промокод</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Сумма заказа"
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
            margin="normal"
            required
            inputProps={{ min: 0 }}
          />
          <TextField
            fullWidth
            label="Код промокода"
            value={formData.promocodeCode}
            onChange={(e) =>
              setFormData({ ...formData, promocodeCode: e.target.value.toUpperCase() })
            }
            margin="normal"
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Отмена</Button>
          <Button onClick={handleApplyPromocode} variant="contained">
            Применить
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};
