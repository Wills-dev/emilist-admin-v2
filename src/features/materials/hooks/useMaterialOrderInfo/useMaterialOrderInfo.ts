'use client';
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { usePathname, useSearchParams } from 'next/navigation';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import { materialOrderDetailsFiltersSchema } from '@/features/materials/schemas/materialOrdersApiSchemas';
import { getMaterialOrderDetails } from '@/features/materials/services/getMaterialOrderDetails';
import { readMaterialOrders } from '@/features/materials/helpers/readMaterialOrders';
export function useMaterialOrderInfo(orderId: string) {
  const params = useSearchParams();
  const pathname = usePathname();
  const client = useQueryClient();
  const parsed = materialOrderDetailsFiltersSchema.safeParse(
    Object.fromEntries(params),
  );
  const filters = parsed.success
    ? parsed.data
    : materialOrderDetailsFiltersSchema.parse({});
  const query = useQuery({
    queryKey: [...queryKeys.detail('material-orders', orderId), filters],
    queryFn: ({ signal }) => getMaterialOrderDetails(orderId, filters, signal),
    enabled: parsed.success,
    placeholderData: keepPreviousData,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  // Reuse confirmed fields from this provider's list cache without a fallback list request.
  const order = client
    .getQueriesData<unknown>({
      queryKey: [...queryKeys.domain('material-orders'), 'list'],
    })
    .flatMap(([, body]) => readMaterialOrders(body).rows)
    .find(
      (row) =>
        row.id === orderId &&
        (!filters.productId || row.productId === filters.productId),
    );
  function setSearch(search: string) {
    const next = new URLSearchParams(window.location.search);
    if (search) next.set('search', search);
    else next.delete('search');
    next.delete('page');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  return { query, order, filters, setSearch, invalidFilters: !parsed.success };
}
