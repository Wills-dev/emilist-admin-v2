'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import {
  paymentFiltersSchema,
  type PaymentFilters,
} from '@/features/payments/schemas/paymentFilters';
import { getPayments } from '@/features/payments/services/getPayments';
export function usePaymentsTable() {
  const pathname = usePathname();
  const params = useSearchParams();
  const withdrawals = params.get('tab') === 'withdrawals';
  const parsed = paymentFiltersSchema.safeParse(Object.fromEntries(params));
  const filters = parsed.success ? parsed.data : paymentFiltersSchema.parse({});
  const query = useQuery({
    queryKey: queryKeys.list(
      withdrawals ? 'withdrawals' : 'payments',
      Object.fromEntries(
        Object.entries(filters).map(([key, value]) => [key, value ?? null]),
      ),
    ),
    queryFn: ({ signal }) => getPayments(filters, signal, withdrawals),
    enabled: parsed.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<PaymentFilters>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined || value === '') next.delete(key);
      else next.set(key, String(value));
    }
    if (!('page' in values)) next.delete('page');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  function setTab(withdrawals: boolean) {
    const next = new URLSearchParams();
    for (const key of ['range', 'summaryCurrency']) {
      const value = params.get(key);
      if (value) next.set(key, value);
    }
    if (withdrawals) next.set('tab', 'withdrawals');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  return {
    withdrawals,
    setTab,
    query,
    filters,
    update,
    invalidFilters: !parsed.success,
  };
}
