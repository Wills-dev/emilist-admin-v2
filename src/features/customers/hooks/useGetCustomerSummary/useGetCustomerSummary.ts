'use client';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import { getCustomerSummary } from '@/features/customers/services/getCustomerSummary';
export function useGetCustomerSummary() {
  return useQuery({
    queryKey: queryKeys.list('customer-summary', {}),
    queryFn: ({ signal }) => getCustomerSummary(signal),
    meta: { private: true },
    retry: (count, error) =>
      count < 2 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
}
