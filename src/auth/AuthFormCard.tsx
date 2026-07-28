import { Paper } from '@mui/material';
import type { ReactNode } from 'react';

export function AuthFormCard({ children }: { children: ReactNode }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, sm: 4 },
        width: '100%',
        borderRadius: 4,
        border: '1px solid rgba(226,232,240,0.9)',
        boxShadow: '0 24px 60px rgba(15,23,42,0.22)',
      }}
    >
      {children}
    </Paper>
  );
}
