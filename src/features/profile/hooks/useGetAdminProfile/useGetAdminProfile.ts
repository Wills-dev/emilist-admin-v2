'use client';
import { useSearchParams, usePathname } from 'next/navigation';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import {
  adminProfileFiltersSchema,
  type AdminProfileFilters,
} from '@/features/profile/schemas/adminProfileFiltersSchema';
import { getAdminProfile } from '@/features/profile/services/getAdminProfile';
export function useGetAdminProfile() {
  const params = useSearchParams(),
    pathname = usePathname();
  const parsed = adminProfileFiltersSchema.safeParse(
    Object.fromEntries(params),
  );
  const filters = parsed.success
    ? parsed.data
    : adminProfileFiltersSchema.parse({});
  const query = useQuery({
    queryKey: queryKeys.list('admin-profile', filters),
    queryFn: ({ signal }) => getAdminProfile(filters, signal),
    enabled: parsed.success,
    placeholderData: keepPreviousData,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<AdminProfileFilters>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined) next.delete(key);
      else next.set(key, String(value));
    }
    if (!('page' in values)) next.delete('page');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  return { query, filters, update, invalidFilters: !parsed.success };
}
