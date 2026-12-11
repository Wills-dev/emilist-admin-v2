'use client';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { getCustomerDetails } from '@/features/customers/services/getCustomerDetails';
export function useGetCustomerDetails(id: string) {
  return useQuery({
    queryKey: queryKeys.detail('customers', id),
    queryFn: ({ signal }) => getCustomerDetails(id, signal),
    meta: { private: true },
    retry: false,
  });
}
