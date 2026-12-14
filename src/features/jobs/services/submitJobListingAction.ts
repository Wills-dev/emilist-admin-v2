import { apiClient } from '@/lib/api/apiClient';
import {
  jobListingActionSchema,
  type JobListingActionRequest,
} from '@/features/jobs/schemas/jobListingActionSchema';
export async function submitJobListingAction(
  id: string,
  values: JobListingActionRequest,
  signal: AbortSignal,
) {
  await apiClient.post<unknown>(
    `/api/admin/jobs/${encodeURIComponent(id)}/actions`,
    jobListingActionSchema.parse(values),
    { signal },
  );
}
