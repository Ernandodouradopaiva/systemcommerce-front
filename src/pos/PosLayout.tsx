import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import type { PosUiDensity } from '@/pos/posOperatorPrefs';

/**
 * Shell do PDV — fora do AppLayout administrativo.
 * Otimizado para fullscreen, teclado, leitor e touch.
 */
export function PosLayout({
  children,
  density = 'comfortable',
}: {
  children?: ReactNode;
  density?: PosUiDensity;
}) {
  const gap = density === 'compact' ? 1 : density === 'touch' ? 2 : 1.5;
  const pad = density === 'compact' ? 0.75 : density === 'touch' ? 2 : 1.5;

  return (
    <Box
      data-pos-density={density}
      sx={{
        minHeight: '100dvh',
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        overflow: 'hidden',
        userSelect: 'none',
        touchAction: 'manipulation',
        '--pos-gap': `${gap * 8}px`,
        '--pos-pad': `${pad * 8}px`,
        '& input, & textarea': { userSelect: 'text' },
        '& button, & [role="button"], & .MuiIconButton-root': {
          minHeight: density === 'touch' ? 48 : undefined,
          minWidth: density === 'touch' ? 48 : undefined,
        },
      }}
    >
      {children ?? <Outlet />}
    </Box>
  );
}
