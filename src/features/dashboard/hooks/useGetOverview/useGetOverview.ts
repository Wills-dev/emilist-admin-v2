'use client';
import { useSearchParams, usePathname } from 'next/navigation';
import { overviewFiltersSchema } from '@/features/dashboard/schemas/overviewFilters';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/query/queryKeys';
import { getOverview } from '@/features/dashboard/services/getOverview';
export function useGetOverview() {
  const params = useSearchParams(),
    pathname = usePathname();
  const filters = overviewFiltersSchema.safeParse(Object.fromEntries(params));
  const range = filters.success ? filters.data.range : '';
  const query = useQuery({
    queryKey: queryKeys.list('overview', { range }),
    queryFn: ({ signal }) => getOverview(signal, range),
    enabled: filters.success,
    placeholderData: keepPreviousData,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function updateRange(range: string) {
    const next = new URLSearchParams(window.location.search);
    next.delete('startDate');
    next.delete('endDate');
    if (range) next.set('range', range);
    else next.delete('range');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  return { query, range, updateRange, invalidFilters: !filters.success };
}
