'use client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import { getJobDetails } from '@/features/jobs/services/getJobDetails';
import { readJobDetails } from '@/features/jobs/helpers/readJobDetails';
import { readJobsPresentation } from '@/features/jobs/helpers/readJobsPresentation';
export function useGetJobDetails(jobId: string, enabled = true) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.detail('jobs', jobId),
    queryFn: ({ signal }) => getJobDetails(jobId, signal),
    enabled,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  // Reuse only confirmed list fields already in this provider's cache. Never fetch the list as a fallback.
  const detail = readJobDetails(query.data, jobId);
  const job =
    detail ??
    client
      .getQueriesData<unknown>({
        queryKey: [...queryKeys.domain('jobs'), 'list'],
      })
      .flatMap(([, body]) => readJobsPresentation(body).rows)
      .find((row) => row.id === jobId);
  return { query, job, detail };
}
