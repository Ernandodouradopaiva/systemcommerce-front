import { Stack, Typography } from '@mui/material';

type DetailFieldProps = {
  label: string;
  value?: string | number | boolean | null;
};

export function DetailField({ label, value }: DetailFieldProps) {
  let display: string;
  if (value === null || value === undefined || value === '') {
    display = '—';
  } else if (typeof value === 'boolean') {
    display = value ? 'Sim' : 'Não';
  } else {
    display = String(value);
  }

  return (
    <Stack spacing={0.5}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography>{display}</Typography>
    </Stack>
  );
}
