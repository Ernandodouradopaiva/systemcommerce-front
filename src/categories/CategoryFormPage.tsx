import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { CategoryFormFields } from '@/categories/CategoryFormFields';
import {
  categoryFormSchema,
  emptyCategoryForm,
  type CategoryFormValues,
} from '@/categories/categoryFormSchema';
import { categoryToFormValues, toCategoryPayload } from '@/categories/categoryMappers';
import {
  useCategoriesQuery,
  useCategoryQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from '@/categories/useCategories';
import { FormPageShell } from '@/components/FormPageShell';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PageLoader } from '@/components/PageLoader';
import { applyApiFieldErrors } from '@/utils/formErrors';

type Mode = 'create' | 'edit';

export function CategoryFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage } = useGlobalError();
  const [formError, setFormError] = useState<string | null>(null);

  const categoryQuery = useCategoryQuery(mode === 'edit' ? id : undefined);
  const parentsQuery = useCategoriesQuery({ page: 0, size: 100, status: 'ACTIVE' });
  const createMutation = useCreateCategoryMutation();
  const updateMutation = useUpdateCategoryMutation(id ?? '');

  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: emptyCategoryForm,
  });

  useEffect(() => {
    if (mode === 'edit' && categoryQuery.data) {
      reset(categoryToFormValues(categoryQuery.data));
    }
  }, [mode, categoryQuery.data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const payload = toCategoryPayload(values);
    try {
      if (mode === 'create') {
        const created = await createMutation.mutateAsync(payload);
        showMessage('Categoria criada com sucesso', 'success');
        navigate(`/categories/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync(payload);
      showMessage('Categoria atualizada com sucesso', 'success');
      navigate(`/categories/${updated.id}`);
    } catch (error) {
      const message = applyApiFieldErrors(error, setError);
      setFormError(message);
    }
  });

  if (mode === 'edit' && categoryQuery.isLoading) {
    return <PageLoader label="Carregando categoria..." />;
  }

  if (mode === 'edit' && categoryQuery.isError) {
    return <Alert severity="error">Não foi possível carregar a categoria.</Alert>;
  }

  return (
    <FormPageShell
      title={mode === 'create' ? 'Nova categoria' : 'Editar categoria'}
      description="Categoria pai é opcional. Situação e vínculos são controlados pela API."
      formError={formError}
      cancelTo={mode === 'edit' && id ? `/categories/${id}` : '/categories'}
      submitLabel={mode === 'create' ? 'Salvar' : 'Atualizar'}
      submitting={isSubmitting}
      onSubmit={onSubmit}
    >
      <CategoryFormFields
        register={register}
        control={control}
        errors={errors}
        parentOptions={parentsQuery.data?.data ?? []}
        excludeId={id}
      />
    </FormPageShell>
  );
}

export function CategoryCreatePage() {
  return <CategoryFormPage mode="create" />;
}

export function CategoryEditPage() {
  return <CategoryFormPage mode="edit" />;
}
