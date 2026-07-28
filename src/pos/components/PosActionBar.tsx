import { Button, Stack } from '@mui/material';
import { CanAccess } from '@/auth/CanAccess';
import { PERMISSIONS } from '@/types/permissions';

type PosActionBarProps = {
  disabled?: boolean;
  busy?: boolean;
  canEdit: boolean;
  canSuspend: boolean;
  canCancel: boolean;
  canReceive: boolean;
  hasSelection: boolean;
  onQuantity: () => void;
  onRemove: () => void;
  onDiscount: () => void;
  onSurcharge: () => void;
  onCustomer: () => void;
  onSuspend: () => void;
  onResume: () => void;
  onDiscard: () => void;
  onCancelPaid?: () => void;
  onReceive: () => void;
  onFinalize: () => void;
  onSupply: () => void;
  onWithdrawal: () => void;
  onMovements?: () => void;
};

export function PosActionBar({
  disabled,
  busy,
  canEdit,
  canSuspend,
  canCancel,
  canReceive,
  hasSelection,
  onQuantity,
  onRemove,
  onDiscount,
  onSurcharge,
  onCustomer,
  onSuspend,
  onResume,
  onDiscard,
  onCancelPaid,
  onReceive,
  onFinalize,
  onSupply,
  onWithdrawal,
  onMovements,
}: PosActionBarProps) {
  const baseDisabled = disabled || busy;

  return (
    <Stack
      direction="row"
      spacing={1}
      useFlexGap
      flexWrap="wrap"
      sx={{
        '& .MuiButton-root': {
          minHeight: 48,
          minWidth: { xs: 'calc(50% - 4px)', sm: 120 },
          fontSize: '0.95rem',
        },
      }}
    >
      <Button variant="outlined" disabled={baseDisabled || !canEdit || !hasSelection} onClick={onQuantity}>
        F4 Qtd
      </Button>
      <CanAccess permission={PERMISSIONS.POS_SALE_ITEM_REMOVE}>
        <Button
          variant="outlined"
          color="warning"
          disabled={baseDisabled || !canEdit || !hasSelection}
          onClick={onRemove}
        >
          F11 Remover
        </Button>
      </CanAccess>
      <CanAccess permission={PERMISSIONS.POS_SALE_DISCOUNT}>
        <Button variant="outlined" disabled={baseDisabled || !canEdit} onClick={onDiscount}>
          F5 Desconto
        </Button>
      </CanAccess>
      <CanAccess permission={PERMISSIONS.POS_SALE_CREATE}>
        <Button variant="outlined" disabled={baseDisabled || !canEdit} onClick={onSurcharge}>
          Acréscimo
        </Button>
      </CanAccess>
      <Button variant="outlined" disabled={baseDisabled || !canEdit} onClick={onCustomer}>
        Cliente
      </Button>
      <CanAccess permission={PERMISSIONS.POS_SALE_SUSPEND}>
        <Button variant="outlined" disabled={baseDisabled || !canSuspend} onClick={onSuspend}>
          F6 Suspender
        </Button>
        <Button variant="outlined" disabled={baseDisabled} onClick={onResume}>
          F7 Recuperar
        </Button>
      </CanAccess>
      <CanAccess anyOf={[PERMISSIONS.POS_SALE_CANCEL, PERMISSIONS.POS_CANCEL_DRAFT]}>
        <Button variant="outlined" color="error" disabled={baseDisabled || !canCancel} onClick={onDiscard}>
          Cancelar rascunho
        </Button>
      </CanAccess>
      {onCancelPaid ? (
        <CanAccess
          anyOf={[
            PERMISSIONS.POS_CANCEL_COMPLETED_SALE,
            PERMISSIONS.POS_CANCEL_AUTHORIZE,
            PERMISSIONS.POS_SALE_CANCEL,
          ]}
        >
          <Button variant="outlined" color="error" disabled={baseDisabled} onClick={onCancelPaid}>
            Cancelar venda
          </Button>
        </CanAccess>
      ) : null}
      <CanAccess permission={PERMISSIONS.POS_CASH_WITHDRAWAL}>
        <Button variant="outlined" disabled={baseDisabled} onClick={onWithdrawal}>
          F8 Sangria
        </Button>
      </CanAccess>
      <CanAccess permission={PERMISSIONS.POS_CASH_SUPPLY}>
        <Button variant="outlined" disabled={baseDisabled} onClick={onSupply}>
          F9 Suprimento
        </Button>
      </CanAccess>
      {onMovements ? (
        <CanAccess permission={PERMISSIONS.POS_CASH_MOVEMENT_READ}>
          <Button variant="outlined" disabled={baseDisabled} onClick={onMovements}>
            Movimentos
          </Button>
        </CanAccess>
      ) : null}
      <CanAccess permission={PERMISSIONS.POS_PAYMENT_MANAGE}>
        <Button
          variant="contained"
          color="secondary"
          disabled={baseDisabled || !canReceive}
          onClick={onReceive}
        >
          F10 Receber
        </Button>
      </CanAccess>
      <CanAccess permission={PERMISSIONS.POS_SALE_FINALIZE}>
        <Button variant="contained" disabled={baseDisabled} onClick={onFinalize}>
          F12 Finalizar
        </Button>
      </CanAccess>
    </Stack>
  );
}
