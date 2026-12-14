'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import {
  customerSubscriptionsFiltersSchema,
  type CustomerSubscriptionsFilters,
} from '@/features/customers/schemas/customerSubscriptionsFilters';
import { getCustomerSubscriptions } from '@/features/customers/services/getCustomerSubscriptions';
export function useGetCustomerSubscriptions(customerId: string) {
  const params = useSearchParams();
  const pathname = usePathname();
  const parsed = customerSubscriptionsFiltersSchema.safeParse(
    Object.fromEntries(params),
  );
  const filters = parsed.success
    ? parsed.data
    : customerSubscriptionsFiltersSchema.parse({});
  const query = useQuery({
    queryKey: [
      ...queryKeys.detail('customers', customerId),
      'subscriptions',
      filters,
    ],
    queryFn: ({ signal }) =>
      getCustomerSubscriptions(customerId, filters, signal),
    enabled: parsed.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<CustomerSubscriptionsFilters>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      next.set(key, String(value));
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
