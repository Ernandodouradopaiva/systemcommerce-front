import { describe, expect, it } from 'vitest';
import { categoryHierarchyLabel, toCategoryPayload } from '@/categories/categoryMappers';
import type { Category } from '@/categories/types';

describe('categoryMappers', () => {
  it('monta payload sem inventar regras de ativação', () => {
    expect(
      toCategoryPayload({
        name: ' Bebidas ',
        description: '  ',
        parentId: '',
      }),
    ).toEqual({
      name: 'Bebidas',
      description: null,
      parentId: null,
    });
  });

  it('exibe hierarquia a partir dos dados da API', () => {
    const category: Category = {
      id: '1',
      name: 'Sucos',
      description: null,
      parentId: '0',
      parentName: 'Bebidas',
      status: 'ACTIVE',
      active: true,
      createdAt: '',
      updatedAt: '',
    };
    expect(categoryHierarchyLabel(category)).toBe('Bebidas › Sucos');
  });
});
