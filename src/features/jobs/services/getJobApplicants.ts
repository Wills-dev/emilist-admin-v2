import { apiClient } from '@/lib/api/apiClient';
import type { JobApplicantsFilters } from '@/features/jobs/schemas/jobsApiSchemas';
export async function getJobApplicants(
  jobId: string,
  filters: JobApplicantsFilters,
  signal: AbortSignal,
) {
  const response = await apiClient.get<unknown>(
    `/api/admin/jobs/${encodeURIComponent(jobId)}/applicants`,
    { params: { ...filters, status: filters.status || undefined }, signal },
  );
  return response.data;
}
