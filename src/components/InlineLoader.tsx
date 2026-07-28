import { Box, CircularProgress, Stack, Typography } from '@mui/material';

type InlineLoaderProps = {
  label?: string;
  minHeight?: number;
};

export function InlineLoader({ label = 'Carregando...', minHeight = 160 }: InlineLoaderProps) {
  return (
    <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ py: 4, minHeight }}>
      <CircularProgress size={32} />
      <Typography color="text.secondary">{label}</Typography>
    </Stack>
  );
}

type PageSectionLoaderProps = {
  label?: string;
};

export function PageSectionLoader({ label }: PageSectionLoaderProps) {
  return (
    <Box>
      <InlineLoader label={label} />
    </Box>
  );
}
