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
import { Add, Edit, Block } from '@mui/icons-material';
import { MaterialReactTable, type MRT_ColumnDef } from 'material-react-table';
import { Layout } from '../components/Layout';
import { usersApi, type User, type UpdateUserDto } from '../api/users';

export const Users = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<UpdateUserDto>({});

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await usersApi.getAll();
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ name: user.name, phone: user.phone, isActive: user.isActive });
    setDialogOpen(true);
  };

  const handleDeactivate = async (id: string) => {
    try {
      await usersApi.deactivate(id);
      loadUsers();
    } catch (error) {
      console.error('Failed to deactivate user:', error);
    }
  };

  const handleSave = async () => {
    if (!editingUser) return;
    try {
      await usersApi.update(editingUser._id, formData);
      setDialogOpen(false);
      setEditingUser(null);
      loadUsers();
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };

  const columns: MRT_ColumnDef<User>[] = [
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'name',
      header: 'Имя',
    },
    {
      accessorKey: 'phone',
      header: 'Телефон',
    },
    {
      accessorKey: 'isActive',
      header: 'Статус',
      Cell: ({ cell }) => (
        <Chip
          label={cell.getValue() ? 'Активен' : 'Неактивен'}
          color={cell.getValue() ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Создан',
      Cell: ({ cell }) => new Date(cell.getValue() as string).toLocaleDateString('ru-RU'),
    },
  ];

  return (
    <Layout>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">Пользователи</Typography>
      </Box>

      <MaterialReactTable
        columns={columns}
        data={users}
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
          </Box>
        )}
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Редактировать пользователя</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Имя"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Телефон"
            value={formData.phone || ''}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            margin="normal"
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
