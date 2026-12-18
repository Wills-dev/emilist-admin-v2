'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import {
  materialOrdersFiltersSchema,
  type MaterialOrdersFilters,
} from '@/features/materials/schemas/materialOrdersApiSchemas';
import { getMaterialOrders } from '@/features/materials/services/getMaterialOrders';
export function useGetMaterialOrders(productId?: string) {
  const params = useSearchParams();
  const pathname = usePathname();
  const parsed = materialOrdersFiltersSchema.safeParse(
    Object.fromEntries(params),
  );
  const filters = parsed.success
    ? parsed.data
    : materialOrdersFiltersSchema.parse({});
  const query = useQuery({
    queryKey: queryKeys.list('material-orders', {
      ...filters,
      productId: productId ?? '',
    }),
    queryFn: ({ signal }) => getMaterialOrders(filters, signal, productId),
    enabled: parsed.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<MaterialOrdersFilters>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      if (value === '') next.delete(key);
      else next.set(key, String(value));
    }
    if (!('page' in values)) next.delete('page');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  return { query, filters, update, invalidFilters: !parsed.success };
}
