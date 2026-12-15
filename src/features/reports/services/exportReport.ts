import { apiClient } from '@/lib/api/apiClient';
import { ApiError } from '@/lib/api/apiError';
import type { ReportExportRequest } from '@/features/reports/schemas/reportExportRequestSchema';
export async function exportReport(
  values: ReportExportRequest,
  signal: AbortSignal,
) {
  const response = await apiClient.post<Blob>(
    '/api/admin/reports/export',
    values,
    { responseType: 'blob', signal },
  );
  if (
    !response.data.size ||
    (values.format === 'pdf' &&
      (await response.data.slice(0, 5).text()) !== '%PDF-')
  )
    throw new ApiError('The report file is unavailable.', 'server');
  return response.data;
}
