'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import { getJobs } from '@/features/jobs/services/getJobs';
import { jobsFiltersSchema } from '@/features/jobs/schemas/jobsApiSchemas';

export function useGetJobs() {
  const params = useSearchParams();
  const pathname = usePathname();
  const result = jobsFiltersSchema.safeParse(
    Object.fromEntries(
      ['page', 'limit', 'search', 'status'].flatMap((key) => {
        const value = params.get(key);
        return value === null ? [] : [[key, value]];
      }),
    ),
  );
  const filters = result.success ? result.data : jobsFiltersSchema.parse({});
  const query = useQuery({
    queryKey: queryKeys.list('jobs', filters),
    queryFn: ({ signal }) => getJobs(filters, signal),
    meta: { private: true },
    retry: (count, error) =>
      count < 2 &&
      error instanceof ApiError &&
      ['network', 'timeout', 'server'].includes(error.code),
  });
  function update(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    window.history.replaceState(null, '', `${pathname}?${next}`);
  }
  return { query, filters, update };
}
