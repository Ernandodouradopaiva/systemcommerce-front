import { Box, Button, Paper, Stack } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import type { ReactNode } from 'react';

type FilterBarProps = {
  children: ReactNode;
  onApply: () => void;
  onClear: () => void;
  applyLabel?: string;
  clearLabel?: string;
};

export function FilterBar({
  children,
  onApply,
  onClear,
  applyLabel = 'Filtrar',
  clearLabel = 'Limpar',
}: FilterBarProps) {
  return (
    <Paper sx={{ p: 2.5 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ md: 'flex-end' }}
        useFlexGap
        flexWrap="wrap"
      >
        <Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 2, minWidth: 0 }}>
          {children}
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="contained" startIcon={<SearchIcon />} onClick={onApply}>
            {applyLabel}
          </Button>
          <Button variant="text" color="inherit" onClick={onClear} sx={{ color: 'text.secondary' }}>
            {clearLabel}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
