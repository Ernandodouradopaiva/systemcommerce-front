import type { AuditAction } from '@/audit/types';

export const AUDIT_ACTION_OPTIONS: { value: AuditAction; label: string }[] = [
  { value: 'LOGIN', label: 'Login' },
  { value: 'LOGIN_FAILURE', label: 'Falha de login' },
  { value: 'LOGOUT', label: 'Logout' },
  { value: 'CREATE', label: 'Criação' },
  { value: 'UPDATE', label: 'Alteração' },
  { value: 'ACTIVATE', label: 'Ativação' },
  { value: 'DEACTIVATE', label: 'Inativação' },
  { value: 'STATUS_CHANGE', label: 'Mudança de status' },
  { value: 'STOCK_MOVEMENT', label: 'Movimentação de estoque' },
  { value: 'DELETE', label: 'Exclusão' },
  { value: 'OTHER', label: 'Outro' },
];

export const AUDIT_MODULE_OPTIONS = [
  { value: 'AUTH', label: 'Autenticação' },
  { value: 'USER', label: 'Usuários' },
  { value: 'CUSTOMER', label: 'Clientes' },
  { value: 'PRODUCT', label: 'Produtos' },
  { value: 'INVENTORY', label: 'Estoque' },
  { value: 'SALE', label: 'Vendas' },
  { value: 'PAYMENT', label: 'Pagamentos' },
];

export function auditActionLabel(action: string): string {
  return AUDIT_ACTION_OPTIONS.find((item) => item.value === action)?.label ?? action;
}

export function formatJsonPreview(value: unknown): string {
  if (value == null) {
    return '—';
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
