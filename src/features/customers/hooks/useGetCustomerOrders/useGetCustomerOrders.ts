'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import {
  customerOrdersFiltersSchema,
  type CustomerOrdersFilters,
} from '@/features/customers/schemas/customerOrdersFilters';
import { customerJobsFiltersSchema } from '@/features/customers/schemas/customerJobsFilters';
import { getCustomerOrders } from '@/features/customers/services/getCustomerOrders';
export function useGetCustomerOrders(
  customerId: string,
  kind: 'orders' | 'sales' = 'orders',
) {
  const params = useSearchParams();
  const pathname = usePathname();
  const schema =
    kind === 'sales' ? customerJobsFiltersSchema : customerOrdersFiltersSchema;
  const parsed = schema.safeParse(Object.fromEntries(params));
  const filters = parsed.success ? parsed.data : schema.parse({});
  const query = useQuery({
    queryKey: [...queryKeys.detail('customers', customerId), kind, filters],
    queryFn: ({ signal }) =>
      getCustomerOrders(customerId, filters, signal, kind),
    enabled: parsed.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<CustomerOrdersFilters & { search: string }>) {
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
