import { Chip } from '@mui/material';

type StatusChipProps = {
  status: string;
  activeLabel?: string;
  inactiveLabel?: string;
};

export function StatusChip({
  status,
  activeLabel = 'Ativo',
  inactiveLabel = 'Inativo',
}: StatusChipProps) {
  const isActive = status === 'ACTIVE';
  return (
    <Chip
      size="small"
      label={isActive ? activeLabel : inactiveLabel}
      color={isActive ? 'success' : 'default'}
    />
  );
}
