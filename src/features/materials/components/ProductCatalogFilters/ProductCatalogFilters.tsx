'use client';
import { FilterApplyButton } from '@/components/molecules/FilterApplyButton/FilterApplyButton';
import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/Input/Input';
import type { MaterialProductsFilters } from '@/features/materials/schemas/materialProductsApiSchemas';

type Filters = Pick<MaterialProductsFilters, 'category' | 'merchantId'>;
export function ProductCatalogFilters({
  filters,
  onApply,
}: {
  filters: Filters;
  onApply: (filters: Filters) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Filters>({
    defaultValues: {
      category: filters.category,
      merchantId: filters.merchantId,
    },
  });
  return (
    <form
      noValidate
      onSubmit={handleSubmit(onApply)}
      className="mt-3 flex flex-wrap items-start gap-3"
    >
      <div className="space-y-1">
        <label
          htmlFor="catalog-category"
          className="block text-xs text-slate-600"
        >
          Category
        </label>
        <Input
          id="catalog-category"
          className="h-9 bg-white"
          maxLength={200}
          {...register('category')}
        />
      </div>
      <div className="space-y-1">
        <label
          htmlFor="catalog-merchant"
          className="block text-xs text-slate-600"
        >
          Merchant ID
        </label>
        <Input
          id="catalog-merchant"
          className="h-9 bg-white"
          maxLength={24}
          aria-invalid={!!errors.merchantId}
          aria-describedby={
            errors.merchantId ? 'catalog-merchant-error' : undefined
          }
          {...register('merchantId', {
            validate: (value) =>
              !value ||
              /^[a-fA-F0-9]{24}$/.test(value) ||
              'Enter a 24-character merchant ID.',
          })}
        />
        {errors.merchantId && (
          <p
            id="catalog-merchant-error"
            role="alert"
            className="text-xs text-red-700"
          >
            {errors.merchantId.message}
          </p>
        )}
      </div>
      <FilterApplyButton label="Apply Filters" className="mt-5 h-9" />
    </form>
  );
}
