import { Box, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material';

import FullscreenIcon from '@mui/icons-material/Fullscreen';

import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';

import SettingsIcon from '@mui/icons-material/Settings';

import WifiIcon from '@mui/icons-material/Wifi';

import WifiOffIcon from '@mui/icons-material/WifiOff';

import { Link as RouterLink } from 'react-router-dom';

import { CASH_SESSION_STATUS_LABEL } from '@/pos/posLabels';

import type { CashSession } from '@/pos/types';



type PosHeaderProps = {

  session: CashSession | null;

  organizationLabel?: string | null;

  operatorName: string;

  sellerName?: string | null;

  sellerDiffersFromOperator?: boolean;

  warehouseCode?: string | null;

  online: boolean;

  now: Date;

  busy?: boolean;

  fullscreen: boolean;

  onToggleFullscreen: () => void;

  onOpenShortcuts: () => void;

  onSelectSeller?: () => void;

};



export function PosHeader({

  session,

  organizationLabel,

  operatorName,

  sellerName,

  sellerDiffersFromOperator = false,

  warehouseCode,

  online,

  now,

  busy = false,

  fullscreen,

  onToggleFullscreen,

  onOpenShortcuts,

  onSelectSeller,

}: PosHeaderProps) {

  const timeLabel = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });



  return (

    <Box

      component="header"

      sx={{

        px: { xs: 1.5, md: 2 },

        py: 1,

        bgcolor: 'primary.main',

        color: 'primary.contrastText',

        display: 'flex',

        alignItems: 'center',

        gap: 1.5,

        flexWrap: 'wrap',

        minHeight: 56,

      }}

    >

      <Typography

        component={RouterLink}

        to="/dashboard"

        variant="h6"

        sx={{

          color: 'inherit',

          textDecoration: 'none',

          fontFamily: '"Source Serif 4", Georgia, serif',

          fontWeight: 700,

          mr: 1,

        }}

      >

        PDV

      </Typography>



      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ flex: 1, minWidth: 0 }}>

        {organizationLabel ? (

          <Chip

            size="small"

            label={organizationLabel}

            sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: 'inherit' }}

          />

        ) : null}

        <Chip

          size="small"

          label={session ? `${session.storeCode} — ${session.storeName}` : 'Loja —'}

          sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: 'inherit' }}

        />

        <Chip

          size="small"

          label={session ? `Term. ${session.terminalCode}` : 'Terminal —'}

          sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: 'inherit' }}

        />

        <Chip

          size="small"

          label={session ? `Caixa ${session.terminalNumber}` : 'Caixa —'}

          sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: 'inherit' }}

        />

        {warehouseCode ? (

          <Chip

            size="small"

            label={`Dep. ${warehouseCode}`}

            sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: 'inherit' }}

          />

        ) : null}

        <Chip

          size="small"

          label={`Op. ${operatorName}`}

          sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: 'inherit' }}

        />

        <Chip

          size="small"

          clickable={Boolean(onSelectSeller)}

          onClick={onSelectSeller}

          label={`Vend. ${sellerName ?? '—'}`}

          color={sellerDiffersFromOperator ? 'warning' : 'default'}

          sx={{

            bgcolor: sellerDiffersFromOperator ? undefined : 'rgba(255,255,255,0.12)',

            color: sellerDiffersFromOperator ? undefined : 'inherit',

            fontWeight: sellerDiffersFromOperator ? 700 : 400,

          }}

        />

        <Chip

          size="small"

          color={session?.status === 'OPEN' ? 'success' : 'default'}

          label={

            session

              ? CASH_SESSION_STATUS_LABEL[session.status] ?? session.status

              : 'Caixa fechado'

          }

          sx={{ fontWeight: 700 }}

        />

        <Chip

          size="small"

          label={timeLabel}

          sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: 'inherit' }}

        />

        {busy ? (

          <Chip size="small" label="Processando…" color="warning" sx={{ fontWeight: 700 }} />

        ) : null}

      </Stack>



      <Tooltip title={online ? 'Conectado' : 'Sem conexão'}>

        <Chip

          size="small"

          icon={online ? <WifiIcon /> : <WifiOffIcon />}

          label={online ? 'Online' : 'Offline'}

          color={online ? 'success' : 'error'}

          sx={{ '& .MuiChip-icon': { color: 'inherit' } }}

        />

      </Tooltip>



      <Tooltip title="Configurações (atalhos, leitor, interface)">

        <IconButton color="inherit" onClick={onOpenShortcuts} aria-label="Configurações do PDV">

          <SettingsIcon />

        </IconButton>

      </Tooltip>

      <Tooltip title={fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}>

        <IconButton color="inherit" onClick={onToggleFullscreen} aria-label="Tela cheia">

          {fullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}

        </IconButton>

      </Tooltip>

    </Box>

  );

}


