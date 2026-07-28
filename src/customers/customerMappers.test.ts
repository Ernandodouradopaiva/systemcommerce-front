import { describe, expect, it } from 'vitest';
import { digitsOnly, formatCep, formatCnpj, formatCpf, formatDocument } from '@/utils/masks';
import { toCustomerPayload } from '@/customers/customerMappers';
import type { CustomerFormValues } from '@/customers/customerFormSchema';

describe('masks', () => {
  it('formata CPF e CNPJ', () => {
    expect(formatCpf('52998224725')).toBe('529.982.247-25');
    expect(formatCnpj('11222333000181')).toBe('11.222.333/0001-81');
    expect(formatDocument('PF', '52998224725')).toContain('.');
    expect(digitsOnly('529.982.247-25')).toBe('52998224725');
    expect(formatCep('01310100')).toBe('01310-100');
  });
});

describe('toCustomerPayload', () => {
  it('envia apenas dígitos no documento e normaliza UF', () => {
    const values: CustomerFormValues = {
      type: 'PF',
      name: ' Ana ',
      tradeName: '',
      document: '529.982.247-25',
      stateRegistration: '',
      email: 'ana@test.com',
      phone: '(11) 99999-1111',
      mobile: '',
      birthDate: '1990-01-01',
      notes: '',
      zipCode: '01310-100',
      street: 'Rua A',
      number: '10',
      complement: '',
      district: 'Centro',
      city: 'São Paulo',
      state: 'sp',
    };

    const payload = toCustomerPayload(values);
    expect(payload.document).toBe('52998224725');
    expect(payload.name).toBe('Ana');
    expect(payload.state).toBe('SP');
    expect(payload.zipCode).toBe('01310100');
    expect(payload.phone).toBe('11999991111');
    expect(payload.tradeName).toBeNull();
  });
});
