import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import {
  jobsFiltersSchema,
  jobApplicantsFiltersSchema,
} from '@/features/jobs/schemas/jobsApiSchemas';

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}

export async function handleGetJobs(
  request: NextRequest,
  token?: string,
  scope: 'list' | 'summary' | 'details' | 'applicants' | 'invoices' = 'list',
  jobId?: string,
) {
  if (!token || token.length > 3500 || /\s/.test(token))
    return json({ message: 'Authentication required.' }, 401);
  if (
    (scope === 'details' || scope === 'applicants' || scope === 'invoices') &&
    (!jobId ||
      jobId.length > 200 ||
      ['.', '..'].includes(jobId) ||
      /[/\\]/.test(jobId))
  )
    return json({ message: 'Invalid job identifier.' }, 400);
  const filters =
    scope === 'applicants'
      ? jobApplicantsFiltersSchema.safeParse(
          Object.fromEntries(request.nextUrl.searchParams),
        )
      : scope !== 'list'
        ? { success: true as const, data: {} }
        : jobsFiltersSchema.safeParse(
            Object.fromEntries(request.nextUrl.searchParams),
          );
  if (!filters.success) return json({ message: 'Invalid jobs filters.' }, 400);
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json({ message: 'Jobs API is not configured.' }, 503);
  }
  const url = new URL(
    `${settings.apiUrl.replace(/\/$/, '')}/admin/jobs${scope === 'summary' ? '/summary' : scope === 'details' || scope === 'applicants' || scope === 'invoices' ? `/${encodeURIComponent(jobId!)}/${scope}` : ''}`,
  );
  for (const [key, value] of Object.entries(filters.data)) {
    if (value !== '') url.searchParams.set(key, String(value));
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    // The backend validates the bearer session and jobs permission on every read.
    const response = await fetch(url, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
      redirect: 'error',
      signal,
    });
    if (!response.ok)
      return json(
        { message: 'Unable to load jobs.' },
        response.status === 401 || response.status === 403
          ? response.status
          : 502,
      );
    const body: unknown = await response.json();
    return json(body, response.status);
  } catch {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    return json(
      { message: 'Unable to load jobs.' },
      signal.aborted ? 504 : 502,
    );
  }
}
