import { z } from 'zod';
import { digitsOnly } from '@/utils/masks';

const optionalText = z.string().optional().or(z.literal(''));

export const customerFormSchema = z
  .object({
    type: z.enum(['PF', 'PJ'], { required_error: 'Informe o tipo de pessoa' }),
    name: z.string().min(1, 'Informe o nome ou razão social').max(200),
    tradeName: optionalText,
    document: z.string().min(1, 'Informe o CPF ou CNPJ'),
    stateRegistration: optionalText,
    email: z
      .string()
      .optional()
      .or(z.literal(''))
      .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
        message: 'E-mail inválido',
      }),
    phone: optionalText,
    mobile: optionalText,
    birthDate: optionalText,
    notes: optionalText,
    zipCode: optionalText,
    street: optionalText,
    number: optionalText,
    complement: optionalText,
    district: optionalText,
    city: optionalText,
    state: z
      .string()
      .optional()
      .or(z.literal(''))
      .refine((value) => !value || /^[A-Za-z]{2}$/.test(value), {
        message: 'UF deve ter 2 letras',
      }),
    classification: z
      .enum(['REGULAR', 'VIP', 'WHOLESALE', 'RESELLER', 'GOVERNMENT', 'OTHER', ''])
      .optional(),
    commercialNotes: optionalText,
    municipalRegistration: optionalText,
    allowQuoteWhenBlocked: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const digits = digitsOnly(data.document);
    if (data.type === 'PF' && digits.length !== 11) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['document'],
        message: 'CPF deve ter 11 dígitos',
      });
    }
    if (data.type === 'PJ' && digits.length !== 14) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['document'],
        message: 'CNPJ deve ter 14 dígitos',
      });
    }
  });

export type CustomerFormValues = z.infer<typeof customerFormSchema>;

export const emptyCustomerForm: CustomerFormValues = {
  type: 'PF',
  name: '',
  tradeName: '',
  document: '',
  stateRegistration: '',
  email: '',
  phone: '',
  mobile: '',
  birthDate: '',
  notes: '',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  state: '',
  classification: '',
  commercialNotes: '',
  municipalRegistration: '',
  allowQuoteWhenBlocked: true,
};
