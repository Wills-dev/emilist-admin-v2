'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import {
  customerOrdersFiltersSchema,
  type CustomerOrdersFilters,
} from '@/features/customers/schemas/customerOrdersFilters';
import { getCustomerOrders } from '@/features/customers/services/getCustomerOrders';
export function useGetCustomerOrders(customerId: string) {
  const params = useSearchParams();
  const pathname = usePathname();
  const parsed = customerOrdersFiltersSchema.safeParse(
    Object.fromEntries(params),
  );
  const filters = parsed.success
    ? parsed.data
    : customerOrdersFiltersSchema.parse({});
  const query = useQuery({
    queryKey: [...queryKeys.detail('customers', customerId), 'orders', filters],
    queryFn: ({ signal }) => getCustomerOrders(customerId, filters, signal),
    enabled: parsed.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<CustomerOrdersFilters>) {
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
