import { blankToNull, digitsOnly } from '@/utils/masks';
import type { Customer, CustomerPayload } from '@/customers/types';
import type { CustomerFormValues } from '@/customers/customerFormSchema';
import { emptyCustomerForm } from '@/customers/customerFormSchema';
import { formatCep, formatDocument, formatPhone } from '@/utils/masks';

export function toCustomerPayload(values: CustomerFormValues): CustomerPayload {
  return {
    type: values.type,
    name: values.name.trim(),
    tradeName: blankToNull(values.tradeName),
    document: digitsOnly(values.document),
    stateRegistration: blankToNull(values.stateRegistration),
    email: blankToNull(values.email),
    phone: blankToNull(digitsOnly(values.phone ?? '')),
    mobile: blankToNull(digitsOnly(values.mobile ?? '')),
    birthDate: values.type === 'PF' ? blankToNull(values.birthDate) : null,
    notes: blankToNull(values.notes),
    zipCode: blankToNull(digitsOnly(values.zipCode ?? '')),
    street: blankToNull(values.street),
    number: blankToNull(values.number),
    complement: blankToNull(values.complement),
    district: blankToNull(values.district),
    city: blankToNull(values.city),
    state: blankToNull(values.state)?.toUpperCase() ?? null,
    classification: blankToNull(values.classification) as CustomerPayload['classification'],
    commercialNotes: blankToNull(values.commercialNotes),
    municipalRegistration: blankToNull(values.municipalRegistration),
    allowQuoteWhenBlocked: values.allowQuoteWhenBlocked ?? true,
  };
}

export function customerToFormValues(customer: Customer): CustomerFormValues {
  return {
    ...emptyCustomerForm,
    type: customer.type,
    name: customer.name,
    tradeName: customer.tradeName ?? '',
    document: formatDocument(customer.type, customer.document),
    stateRegistration: customer.stateRegistration ?? '',
    email: customer.email ?? '',
    phone: customer.phone ? formatPhone(customer.phone) : '',
    mobile: customer.mobile ? formatPhone(customer.mobile) : '',
    birthDate: customer.birthDate ?? '',
    notes: customer.notes ?? '',
    zipCode: customer.zipCode ? formatCep(customer.zipCode) : '',
    street: customer.street ?? '',
    number: customer.number ?? '',
    complement: customer.complement ?? '',
    district: customer.district ?? '',
    city: customer.city ?? '',
    state: customer.state ?? '',
    classification: customer.classification ?? '',
    commercialNotes: customer.commercialNotes ?? '',
    municipalRegistration: customer.municipalRegistration ?? '',
    allowQuoteWhenBlocked: customer.allowQuoteWhenBlocked ?? true,
  };
}

export function statusLabel(status: string): string {
  switch (status) {
    case 'ACTIVE':
      return 'Ativo';
    case 'BLOCKED':
      return 'Bloqueado';
    default:
      return 'Inativo';
  }
}

export function registrationOriginLabel(origin: string): string {
  switch (origin) {
    case 'POS':
      return 'PDV';
    case 'IMPORT':
      return 'Importação';
    case 'ONLINE':
      return 'Online';
    case 'OTHER':
      return 'Outro';
    default:
      return 'ERP';
  }
}

export function addressTypeLabel(type: string): string {
  switch (type) {
    case 'BILLING':
      return 'Cobrança';
    case 'DELIVERY':
      return 'Entrega';
    case 'OTHER':
      return 'Outro';
    default:
      return 'Comercial';
  }
}

export function contactTypeLabel(type: string): string {
  switch (type) {
    case 'FINANCIAL':
      return 'Financeiro';
    case 'COMMERCIAL':
      return 'Comercial';
    case 'OTHER':
      return 'Outro';
    default:
      return 'Geral';
  }
}

export function consentTypeLabel(type: string): string {
  switch (type) {
    case 'DATA_PROCESSING':
      return 'Tratamento de dados';
    case 'OTHER':
      return 'Outro';
    default:
      return 'Marketing';
  }
}

export function classificationLabel(classification: string | null): string {
  switch (classification) {
    case 'VIP':
      return 'VIP';
    case 'WHOLESALE':
      return 'Atacado';
    case 'RESELLER':
      return 'Revenda';
    case 'GOVERNMENT':
      return 'Governo';
    case 'OTHER':
      return 'Outro';
    case 'REGULAR':
      return 'Regular';
    default:
      return '—';
  }
}
