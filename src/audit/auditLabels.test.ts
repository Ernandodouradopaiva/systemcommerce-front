import { describe, expect, it } from 'vitest';
import { auditActionLabel, formatJsonPreview } from '@/audit/auditLabels';

describe('auditLabels', () => {
  it('traduz ações conhecidas', () => {
    expect(auditActionLabel('LOGIN_FAILURE')).toBe('Falha de login');
    expect(auditActionLabel('STOCK_MOVEMENT')).toBe('Movimentação de estoque');
  });

  it('formata json de preview sem vazar null como string vazia', () => {
    expect(formatJsonPreview(null)).toBe('—');
    expect(formatJsonPreview({ password: '[REDACTED]' })).toContain('[REDACTED]');
  });
});
