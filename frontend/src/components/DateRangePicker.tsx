import { useState } from 'react';
import {
  Box,
  Button,
  ButtonGroup,
  Stack,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { ru } from 'date-fns/locale/ru';

export type DatePreset = 'today' | 'last7days' | 'last30days' | 'custom';

export interface DateRange {
  from: Date | null;
  to: Date | null;
  preset: DatePreset;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export const DateRangePicker = ({ value, onChange }: DateRangePickerProps) => {
  const handlePresetChange = (preset: DatePreset) => {
    const now = new Date();
    let from: Date | null = null;
    let to: Date | null = null;

    switch (preset) {
      case 'today':
        from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
        break;
      case 'last7days':
        from = new Date(now);
        from.setDate(from.getDate() - 7);
        to = new Date(now);
        break;
      case 'last30days':
        from = new Date(now);
        from.setDate(from.getDate() - 30);
        to = new Date(now);
        break;
      case 'custom':
        from = value.from;
        to = value.to;
        break;
    }

    onChange({ from, to, preset });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ru}>
      <Stack spacing={2} direction="row" alignItems="center" flexWrap="wrap">
        <ButtonGroup variant="outlined" size="small">
          <Button
            variant={value.preset === 'today' ? 'contained' : 'outlined'}
            onClick={() => handlePresetChange('today')}
          >
            Сегодня
          </Button>
          <Button
            variant={value.preset === 'last7days' ? 'contained' : 'outlined'}
            onClick={() => handlePresetChange('last7days')}
          >
            Последние 7 дней
          </Button>
          <Button
            variant={value.preset === 'last30days' ? 'contained' : 'outlined'}
            onClick={() => handlePresetChange('last30days')}
          >
            Последние 30 дней
          </Button>
          <Button
            variant={value.preset === 'custom' ? 'contained' : 'outlined'}
            onClick={() => handlePresetChange('custom')}
          >
            Произвольный
          </Button>
        </ButtonGroup>

        {value.preset === 'custom' && (
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <DatePicker
              label="От"
              value={value.from}
              onChange={(newValue) =>
                onChange({ ...value, from: newValue })
              }
              slotProps={{ textField: { size: 'small' } }}
            />
            <DatePicker
              label="До"
              value={value.to}
              onChange={(newValue) => onChange({ ...value, to: newValue })}
              slotProps={{ textField: { size: 'small' } }}
            />
          </Box>
        )}
      </Stack>
    </LocalizationProvider>
  );
};
