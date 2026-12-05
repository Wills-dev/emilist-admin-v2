'use client';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import { getJobPayments } from '@/features/jobs/services/getJobPayments';
export function useGetJobPayments(jobId: string) {
  return useQuery({
    queryKey: [...queryKeys.detail('jobs', jobId), 'payments'],
    queryFn: ({ signal }) => getJobPayments(jobId, signal),
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
}
