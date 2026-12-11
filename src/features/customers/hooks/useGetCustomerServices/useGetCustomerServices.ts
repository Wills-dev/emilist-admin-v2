'use client';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { getCustomerServices } from '@/features/customers/services/getCustomerServices';
export function useGetCustomerServices(id: string) {
  return useQuery({
    queryKey: [...queryKeys.detail('customers', id), 'services'],
    queryFn: ({ signal }) => getCustomerServices(id, signal),
    meta: { private: true },
    retry: false,
  });
}
