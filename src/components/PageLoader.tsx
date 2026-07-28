import { Box, CircularProgress, Typography } from '@mui/material';

type Props = {
  label?: string;
};

export function PageLoader({ label = 'Carregando...' }: Props) {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap={2}
      minHeight={240}
    >
      <CircularProgress />
      <Typography color="text.secondary">{label}</Typography>
    </Box>
  );
}
