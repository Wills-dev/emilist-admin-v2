'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import {
  customerTransactionsFiltersSchema,
  type CustomerTransactionsFilters,
} from '@/features/customers/schemas/customerTransactionsFilters';
import { getCustomerTransactions } from '@/features/customers/services/getCustomerTransactions';
export function useGetCustomerTransactions(customerId: string) {
  const params = useSearchParams();
  const pathname = usePathname();
  const parsed = customerTransactionsFiltersSchema.safeParse(
    Object.fromEntries(params),
  );
  const filters = parsed.success
    ? parsed.data
    : customerTransactionsFiltersSchema.parse({});
  const query = useQuery({
    queryKey: [
      ...queryKeys.detail('customers', customerId),
      'transactions',
      filters,
    ],
    queryFn: ({ signal }) =>
      getCustomerTransactions(customerId, filters, signal),
    enabled: parsed.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<CustomerTransactionsFilters>) {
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
