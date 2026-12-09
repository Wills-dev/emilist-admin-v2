'use client';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { usePathname, useSearchParams } from 'next/navigation';
import { queryKeys } from '@/lib/query/queryKeys';
import { ApiError } from '@/lib/api/apiError';
import {
  jobApplicantsFiltersSchema,
  type JobApplicantsFilters,
} from '@/features/jobs/schemas/jobsApiSchemas';
import { getJobApplicants } from '@/features/jobs/services/getJobApplicants';
export function useGetJobApplicants(jobId: string) {
  const params = useSearchParams();
  const pathname = usePathname();
  const parsed = jobApplicantsFiltersSchema.safeParse(
    Object.fromEntries(params),
  );
  const filters = parsed.success
    ? parsed.data
    : jobApplicantsFiltersSchema.parse({});
  const query = useQuery({
    queryKey: [...queryKeys.detail('jobs', jobId), 'applicants', filters],
    queryFn: ({ signal }) => getJobApplicants(jobId, filters, signal),
    enabled: parsed.success,
    placeholderData: keepPreviousData,
    meta: { private: true },
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      ['network', 'timeout'].includes(error.code),
  });
  function update(values: Partial<JobApplicantsFilters>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      if (value === '') next.delete(key);
      else next.set(key, String(value));
    }
    if (!('page' in values)) next.delete('page');
    next.delete('applicant');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  function setSearch(value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set('search', value);
    else next.delete('search');
    next.delete('applicant');
    window.history.replaceState(
      null,
      '',
      `${pathname}${next.size ? `?${next}` : ''}`,
    );
  }
  function select(id: string) {
    const next = new URLSearchParams(window.location.search);
    next.set('applicant', id);
    window.history.replaceState(null, '', `${pathname}?${next}`);
  }
  return {
    query,
    filters,
    invalidFilters: !parsed.success,
    update,
    select,
    selectedId: params.get('applicant'),
    search: params.get('search') ?? '',
    setSearch,
  };
}
