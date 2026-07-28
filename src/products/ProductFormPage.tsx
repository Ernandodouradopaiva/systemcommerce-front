import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useBrandsQuery } from '@/brands/useBrands';
import { useCategoriesQuery } from '@/categories/useCategories';
import { FormPageShell } from '@/components/FormPageShell';
import { useGlobalError } from '@/components/GlobalErrorProvider';
import { PageLoader } from '@/components/PageLoader';
import { useManufacturersQuery } from '@/manufacturers/useManufacturers';
import { useProductLinesQuery } from '@/productLines/useProductLines';
import { ProductFormFields } from '@/products/ProductFormFields';
import {
  emptyProductForm,
  productFormSchema,
  type ProductFormValues,
} from '@/products/productFormSchema';
import { productToFormValues, toProductPayload } from '@/products/productMappers';
import {
  useCreateProductMutation,
  useProductQuery,
  useUpdateProductMutation,
} from '@/products/useProducts';
import { applyApiFieldErrors } from '@/utils/formErrors';

type Mode = 'create' | 'edit';

export function ProductFormPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showMessage } = useGlobalError();
  const [formError, setFormError] = useState<string | null>(null);

  const productQuery = useProductQuery(mode === 'edit' ? id : undefined);
  const categoriesQuery = useCategoriesQuery({ page: 0, size: 100, status: 'ACTIVE' });
  const brandsQuery = useBrandsQuery({ page: 0, size: 200, status: 'ACTIVE' });
  const manufacturersQuery = useManufacturersQuery({ page: 0, size: 200, status: 'ACTIVE' });
  const productLinesQuery = useProductLinesQuery({ page: 0, size: 200, status: 'ACTIVE' });
  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation(id ?? '');

  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: emptyProductForm,
  });

  useEffect(() => {
    if (mode === 'edit' && productQuery.data) {
      reset(productToFormValues(productQuery.data));
    }
  }, [mode, productQuery.data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const payload = toProductPayload(values);
    try {
      if (mode === 'create') {
        const created = await createMutation.mutateAsync(payload);
        showMessage('Produto criado com sucesso', 'success');
        navigate(`/products/${created.id}`);
        return;
      }
      const updated = await updateMutation.mutateAsync(payload);
      showMessage('Produto atualizado com sucesso', 'success');
      navigate(`/products/${updated.id}`);
    } catch (error) {
      const message = applyApiFieldErrors(error, setError);
      setFormError(message);
    }
  });

  if (mode === 'edit' && productQuery.isLoading) {
    return <PageLoader label="Carregando produto..." />;
  }

  if (mode === 'edit' && productQuery.isError) {
    return <Alert severity="error">Não foi possível carregar o produto.</Alert>;
  }

  return (
    <FormPageShell
      title={mode === 'create' ? 'Novo produto' : 'Editar produto'}
      description="Preços e estoque mínimo são enviados à API. Unicidade de SKU/código é validada no servidor."
      formError={formError}
      cancelTo={mode === 'edit' && id ? `/products/${id}` : '/products'}
      submitLabel={mode === 'create' ? 'Salvar' : 'Atualizar'}
      submitting={isSubmitting}
      onSubmit={onSubmit}
    >
      <ProductFormFields
        register={register}
        control={control}
        errors={errors}
        categories={categoriesQuery.data?.data ?? []}
        brands={brandsQuery.data?.data ?? []}
        manufacturers={manufacturersQuery.data?.data ?? []}
        productLines={productLinesQuery.data?.data ?? []}
      />
    </FormPageShell>
  );
}

export function ProductCreatePage() {
  return <ProductFormPage mode="create" />;
}

export function ProductEditPage() {
  return <ProductFormPage mode="edit" />;
}
