'use client';
import { useSearchParams, usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import { materialSummaryFiltersSchema } from '@/features/materials/schemas/materialSummaryFilters';
import { getMaterialSummary } from '@/features/materials/services/getMaterialSummary';

export function useGetMaterialSummary() {
  const params = useSearchParams();
  const pathname = usePathname();
  const parsed = materialSummaryFiltersSchema.safeParse(
    Object.fromEntries(params),
  );
  const filters = parsed.success ? parsed.data : { range: '30d' as const };
  const query = useQuery({
    queryKey: queryKeys.list('material-summary', {
      range: filters.range ?? null,
      startDate: filters.startDate ?? null,
      endDate: filters.endDate ?? null,
    }),
    queryFn: ({ signal }) => getMaterialSummary(filters, signal),
    enabled: parsed.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 2 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: {
    range?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const next = new URLSearchParams(window.location.search);
    for (const key of ['range', 'startDate', 'endDate']) next.delete(key);
    for (const [key, value] of Object.entries(values))
      if (value) next.set(key, value);
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  return { query, filters, invalidFilters: !parsed.success, update };
}
