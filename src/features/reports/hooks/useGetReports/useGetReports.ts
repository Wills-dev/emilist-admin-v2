'use client';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import { getReports } from '@/features/reports/services/getReports';
import { reportsFiltersSchema } from '@/features/reports/schemas/reportsFiltersSchema';
import { useReportRange } from '@/features/reports/hooks/useReportRange/useReportRange';
export function useGetReports() {
  const { dates } = useReportRange();
  const params = useSearchParams();
  const parsed = reportsFiltersSchema.safeParse(
    params.has('range') ? { startDate: dates.from, endDate: dates.to } : {},
  );
  const filters = parsed.success ? parsed.data : {};
  const query = useQuery({
    queryKey: queryKeys.list('reports', filters),
    queryFn: ({ signal }) => getReports(filters, signal),
    enabled: parsed.success,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  return { query, invalidFilters: !parsed.success };
}
