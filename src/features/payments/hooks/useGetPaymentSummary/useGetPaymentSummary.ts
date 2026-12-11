'use client';
import { useSearchParams, usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import {
  paymentSummaryFiltersSchema,
  type PaymentSummaryFilters,
} from '@/features/payments/schemas/paymentSummaryFilters';
import { getPaymentSummary } from '@/features/payments/services/getPaymentSummary';
export function useGetPaymentSummary() {
  const params = useSearchParams();
  const pathname = usePathname();
  const parsed = paymentSummaryFiltersSchema.safeParse({
    range: params.get('range') ?? undefined,
    currency: params.get('summaryCurrency') ?? undefined,
  });
  const filters = parsed.success
    ? parsed.data
    : paymentSummaryFiltersSchema.parse({});
  const query = useQuery({
    queryKey: queryKeys.list('payment-summary', {
      range: filters.range ?? null,
      currency: filters.currency,
    }),
    queryFn: ({ signal }) => getPaymentSummary(filters, signal),
    enabled: parsed.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 2 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<PaymentSummaryFilters>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined)
        next.delete(key === 'currency' ? 'summaryCurrency' : key);
      else next.set(key === 'currency' ? 'summaryCurrency' : key, value);
    }
    window.history.replaceState(null, '', `${pathname}?${next}`);
  }
  return { query, filters, invalidFilters: !parsed.success, update };
}
