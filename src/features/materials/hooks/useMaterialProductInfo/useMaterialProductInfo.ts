'use client';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { usePathname, useSearchParams } from 'next/navigation';
import { materialProductsFiltersSchema } from '@/features/materials/schemas/materialProductsApiSchemas';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import { readMaterialProductDetails } from '@/features/materials/helpers/readMaterialProductDetails';
import { getMaterialProductDetails } from '@/features/materials/services/getMaterialProducts';

export function useMaterialProductInfo(productId: string) {
  const params = useSearchParams();
  const pathname = usePathname();
  const parsedFilters = materialProductsFiltersSchema.safeParse(
    Object.fromEntries(
      ['page', 'limit', 'search'].flatMap((key) => {
        const value = params.get(key);
        return value === null ? [] : [[key, value]];
      }),
    ),
  );
  const { page, limit, search } = parsedFilters.success
    ? parsedFilters.data
    : materialProductsFiltersSchema.parse({});
  const filters = { page, limit, search };
  const query = useQuery({
    queryKey: [...queryKeys.detail('material-products', productId), filters],
    queryFn: ({ signal }) =>
      getMaterialProductDetails(productId, signal, filters),
    placeholderData: keepPreviousData,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  const product = readMaterialProductDetails(query.data, productId);
  function setSearch(value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set('search', value);
    else next.delete('search');
    next.delete('page');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  function setPage(page: number) {
    const next = new URLSearchParams(window.location.search);
    next.set('page', String(page));
    window.history.replaceState(null, '', `${pathname}?${next}`);
  }
  return { query, product, filters, setSearch, setPage };
}
