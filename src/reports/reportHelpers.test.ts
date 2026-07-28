import { describe, expect, it } from 'vitest';
import { reportSupportsCsv } from '@/reports/downloadCsv';
import { REPORT_OPTIONS } from '@/reports/reportLabels';

describe('report helpers', () => {
  it('lista os relatórios suportados', () => {
    expect(REPORT_OPTIONS.length).toBeGreaterThanOrEqual(10);
  });

  it('indica CSV apenas quando a API oferece', () => {
    expect(reportSupportsCsv('sales')).toBe(true);
    expect(reportSupportsCsv('top-sold')).toBe(false);
  });
});
