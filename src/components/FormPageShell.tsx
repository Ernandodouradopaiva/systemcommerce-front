import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';

type FormPageShellProps = {
  title: string;
  description?: string;
  formError?: string | null;
  cancelTo: string;
  submitLabel: string;
  submitting?: boolean;
  onSubmit: () => void;
  children: ReactNode;
};

export function FormPageShell({
  title,
  description,
  formError,
  cancelTo,
  submitLabel,
  submitting = false,
  onSubmit,
  children,
}: FormPageShellProps) {
  return (
    <Paper sx={{ p: { xs: 2.5, md: 3.5 } }}>
      <Stack spacing={1} mb={3}>
        <Typography variant="h4">{title}</Typography>
        {description ? (
          <Typography color="text.secondary" sx={{ maxWidth: 640 }}>
            {description}
          </Typography>
        ) : null}
      </Stack>

      <Box component="form" onSubmit={onSubmit} noValidate>
        <Stack spacing={3}>
          {formError ? <Alert severity="error">{formError}</Alert> : null}
          {children}
          <Stack
            direction="row"
            spacing={2}
            justifyContent="flex-end"
            pt={1}
            sx={{ borderTop: '1px solid', borderColor: 'divider' }}
          >
            <Button component={RouterLink} to={cancelTo} color="inherit" sx={{ color: 'text.secondary' }}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitLabel}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Paper>
  );
}
