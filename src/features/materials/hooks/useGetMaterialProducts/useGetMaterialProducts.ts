'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import {
  materialProductsFiltersSchema,
  type MaterialProductsFilters,
} from '@/features/materials/schemas/materialProductsApiSchemas';
import { getMaterialProducts } from '@/features/materials/services/getMaterialProducts';

export function useGetMaterialProducts() {
  const params = useSearchParams();
  const pathname = usePathname();
  const result = materialProductsFiltersSchema.safeParse(
    Object.fromEntries(params),
  );
  const filters = result.success
    ? result.data
    : materialProductsFiltersSchema.parse({});
  const query = useQuery({
    queryKey: queryKeys.list('material-products', filters),
    queryFn: ({ signal }) => getMaterialProducts(filters, signal),
    enabled: result.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 2 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<MaterialProductsFilters>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      if (value === '' || value === 'all') next.delete(key);
      else next.set(key, String(value));
    }
    if (!('page' in values)) next.delete('page');
    const search = next.toString();
    window.history.replaceState(
      null,
      '',
      `${pathname}${search ? `?${search}` : ''}`,
    );
  }
  return { query, filters, update, invalidFilters: !result.success };
}
