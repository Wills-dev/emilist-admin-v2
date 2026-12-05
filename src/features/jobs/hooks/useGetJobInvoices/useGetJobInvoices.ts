'use client';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import { getJobInvoices } from '@/features/jobs/services/getJobInvoices';
export function useGetJobInvoices(jobId: string) {
  return useQuery({
    queryKey: [...queryKeys.detail('jobs', jobId), 'invoices'],
    queryFn: ({ signal }) => getJobInvoices(jobId, signal),
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
}
