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
  IconButton,
  Chip,
} from '@mui/material';
import { Add, Edit, Delete, Block } from '@mui/icons-material';
import { MaterialReactTable, type MRT_ColumnDef } from 'material-react-table';
import { Layout } from '../components/Layout';
import {
  promocodesApi,
  type Promocode,
  type CreatePromocodeDto,
  type UpdatePromocodeDto,
} from '../api/promocodes';

export const Promocodes = () => {
  const [promocodes, setPromocodes] = useState<Promocode[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<Promocode | null>(null);
  const [formData, setFormData] = useState<CreatePromocodeDto | UpdatePromocodeDto>({
    code: '',
    discountPercent: 0,
    totalLimit: 0,
    perUserLimit: 0,
    isActive: true,
  });

  useEffect(() => {
    loadPromocodes();
  }, []);

  const loadPromocodes = async () => {
    try {
      const response = await promocodesApi.getAll();
      setPromocodes(response.data);
    } catch (error) {
      console.error('Failed to load promocodes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingPromo(null);
    setFormData({
      code: '',
      discountPercent: 0,
      totalLimit: 0,
      perUserLimit: 0,
      isActive: true,
    });
    setDialogOpen(true);
  };

  const handleEdit = (promo: Promocode) => {
    setEditingPromo(promo);
    setFormData({
      code: promo.code,
      discountPercent: promo.discountPercent,
      totalLimit: promo.totalLimit,
      perUserLimit: promo.perUserLimit,
      startsAt: promo.startsAt,
      endsAt: promo.endsAt,
      isActive: promo.isActive,
    });
    setDialogOpen(true);
  };

  const handleDeactivate = async (id: string) => {
    try {
      await promocodesApi.deactivate(id);
      loadPromocodes();
    } catch (error) {
      console.error('Failed to deactivate promocode:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить промокод?')) return;
    try {
      await promocodesApi.remove(id);
      loadPromocodes();
    } catch (error) {
      console.error('Failed to delete promocode:', error);
    }
  };

  const handleSave = async () => {
    try {
      if (editingPromo) {
        await promocodesApi.update(editingPromo._id, formData as UpdatePromocodeDto);
      } else {
        await promocodesApi.create(formData as CreatePromocodeDto);
      }
      setDialogOpen(false);
      setEditingPromo(null);
      loadPromocodes();
    } catch (error) {
      console.error('Failed to save promocode:', error);
    }
  };

  const columns: MRT_ColumnDef<Promocode>[] = [
    {
      accessorKey: 'code',
      header: 'Код',
      size: 120,
    },
    {
      accessorKey: 'discountPercent',
      header: 'Скидка (%)',
      size: 110,
    },
    {
      accessorKey: 'totalLimit',
      header: 'Общий лимит',
      size: 130,
    },
    {
      accessorKey: 'perUserLimit',
      header: 'Лимит на пользователя',
      size: 160,
    },
    {
      accessorKey: 'isActive',
      header: 'Статус',
      size: 110,
      Cell: ({ cell }) => (
        <Chip
          label={cell.getValue() ? 'Активен' : 'Неактивен'}
          color={cell.getValue() ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    {
      accessorKey: 'startsAt',
      header: 'Начало',
      size: 150,
      Cell: ({ cell }) =>
        cell.getValue() ? new Date(cell.getValue() as string).toLocaleDateString('ru-RU') : '-',
    },
    {
      accessorKey: 'endsAt',
      header: 'Конец',
      size: 150,
      Cell: ({ cell }) =>
        cell.getValue() ? new Date(cell.getValue() as string).toLocaleDateString('ru-RU') : '-',
    },
  ];

  return (
    <Layout>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">Промокоды</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={handleCreate}>
          Создать
        </Button>
      </Box>

      <MaterialReactTable
        columns={columns}
        data={promocodes}
        state={{ isLoading: loading }}
        enableRowActions
        renderRowActions={({ row }) => (
          <Box>
            <IconButton onClick={() => handleEdit(row.original)}>
              <Edit />
            </IconButton>
            {row.original.isActive && (
              <IconButton onClick={() => handleDeactivate(row.original._id)}>
                <Block />
              </IconButton>
            )}
            <IconButton onClick={() => handleDelete(row.original._id)}>
              <Delete />
            </IconButton>
          </Box>
        )}
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingPromo ? 'Редактировать промокод' : 'Создать промокод'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Код"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Скидка (%)"
            type="number"
            value={formData.discountPercent}
            onChange={(e) =>
              setFormData({ ...formData, discountPercent: Number(e.target.value) })
            }
            margin="normal"
            required
            inputProps={{ min: 0, max: 100 }}
          />
          <TextField
            fullWidth
            label="Общий лимит"
            type="number"
            value={formData.totalLimit}
            onChange={(e) => setFormData({ ...formData, totalLimit: Number(e.target.value) })}
            margin="normal"
            required
            inputProps={{ min: 0 }}
          />
          <TextField
            fullWidth
            label="Лимит на пользователя"
            type="number"
            value={formData.perUserLimit}
            onChange={(e) =>
              setFormData({ ...formData, perUserLimit: Number(e.target.value) })
            }
            margin="normal"
            required
            inputProps={{ min: 0 }}
          />
          <TextField
            fullWidth
            label="Начало действия"
            type="datetime-local"
            value={formData.startsAt ? formData.startsAt.slice(0, 16) : ''}
            onChange={(e) =>
              setFormData({ ...formData, startsAt: e.target.value ? `${e.target.value}:00.000Z` : undefined })
            }
            margin="normal"
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            label="Конец действия"
            type="datetime-local"
            value={formData.endsAt ? formData.endsAt.slice(0, 16) : ''}
            onChange={(e) =>
              setFormData({ ...formData, endsAt: e.target.value ? `${e.target.value}:00.000Z` : undefined })
            }
            margin="normal"
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Отмена</Button>
          <Button onClick={handleSave} variant="contained">
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};
