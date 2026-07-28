import { z } from 'zod';

const optionalText = z.string().optional().or(z.literal(''));

export const categoryFormSchema = z.object({
  name: z.string().min(1, 'Informe o nome').max(120),
  description: optionalText,
  parentId: optionalText,
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const emptyCategoryForm: CategoryFormValues = {
  name: '',
  description: '',
  parentId: '',
};
