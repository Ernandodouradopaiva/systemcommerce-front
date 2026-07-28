import { Button, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

type ErrorPageProps = {
  code: string;
  title: string;
  description: string;
  actionTo?: string;
  actionLabel?: string;
};

export function ErrorPage({
  code,
  title,
  description,
  actionTo = '/dashboard',
  actionLabel = 'Voltar ao início',
}: ErrorPageProps) {
  return (
    <Stack minHeight="100vh" alignItems="center" justifyContent="center" px={2}>
      <Paper sx={{ p: 4, maxWidth: 480, width: '100%' }}>
        <Typography variant="overline" color="secondary.main">
          {code}
        </Typography>
        <Typography variant="h3" gutterBottom>
          {title}
        </Typography>
        <Typography color="text.secondary" mb={3}>
          {description}
        </Typography>
        <Button component={RouterLink} to={actionTo} variant="contained">
          {actionLabel}
        </Button>
      </Paper>
    </Stack>
  );
}
