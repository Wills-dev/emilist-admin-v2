'use client';
import { useSearchParams, usePathname } from 'next/navigation';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import { getSettings } from '@/features/settings/services/getSettings';
import { settingsFiltersSchema } from '@/features/settings/schemas/settingsFiltersSchema';
export function useGetSettings() {
  const params = useSearchParams(),
    pathname = usePathname();
  const parsed = settingsFiltersSchema.safeParse(Object.fromEntries(params));
  const filters = parsed.success
    ? parsed.data
    : settingsFiltersSchema.parse({});
  const query = useQuery({
    queryKey: queryKeys.list('settings', filters),
    queryFn: ({ signal }) => getSettings(filters, signal),
    enabled: parsed.success,
    placeholderData: keepPreviousData,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function setSearch(search: string) {
    const next = new URLSearchParams(window.location.search);
    if (search) next.set('search', search);
    else next.delete('search');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  return { query, filters, setSearch, invalidFilters: !parsed.success };
}
