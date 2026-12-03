'use client';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import { getJobSummary } from '@/features/jobs/services/getJobSummary';
export function useGetJobSummary() {
  return useQuery({
    queryKey: queryKeys.list('job-summary', {}),
    queryFn: ({ signal }) => getJobSummary(signal),
    meta: { private: true },
    retry: (count, error) =>
      count < 2 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
}
