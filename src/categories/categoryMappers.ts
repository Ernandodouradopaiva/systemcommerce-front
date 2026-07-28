import type { Category, CategoryPayload } from '@/categories/types';
import type { CategoryFormValues } from '@/categories/categoryFormSchema';
import { emptyCategoryForm } from '@/categories/categoryFormSchema';
import { blankToNull } from '@/utils/masks';

export function toCategoryPayload(values: CategoryFormValues): CategoryPayload {
  return {
    name: values.name.trim(),
    description: blankToNull(values.description),
    parentId: blankToNull(values.parentId),
  };
}

export function categoryToFormValues(category: Category): CategoryFormValues {
  return {
    ...emptyCategoryForm,
    name: category.name,
    description: category.description ?? '',
    parentId: category.parentId ?? '',
  };
}

export function categoryHierarchyLabel(category: Category): string {
  if (category.parentName) {
    return `${category.parentName} › ${category.name}`;
  }
  return category.name;
}
