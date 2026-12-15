import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import {
  readSameOriginJsonRequest,
  JsonRequestError,
} from '@/lib/api/readSameOriginJsonRequest';
import {
  reportExportRequestSchema,
  REPORT_EXPORT_TYPES,
} from '@/features/reports/schemas/reportExportRequestSchema';
const json = (message: string, status: number) =>
  Response.json(
    { message },
    { status, headers: { 'Cache-Control': 'private, no-store' } },
  );
export async function handleExportReports(
  request: NextRequest,
  token?: string,
) {
  if (!token || token.length > 3500 || /\s/.test(token))
    return json('Authentication required.', 401);
  let body: unknown;
  try {
    body = await readSameOriginJsonRequest(request);
  } catch (error) {
    return json(
      error instanceof JsonRequestError
        ? error.message
        : 'Invalid export request.',
      error instanceof JsonRequestError ? error.status : 400,
    );
  }
  const parsed = reportExportRequestSchema.safeParse(body);
  if (!parsed.success)
    return json('Choose a valid report, format and date interval.', 400);
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json('Report exports are not configured.', 503);
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const response = await fetch(
      `${settings.apiUrl.replace(/\/$/, '')}/admin/reports/export`,
      {
        method: 'POST',
        headers: {
          Accept: REPORT_EXPORT_TYPES[parsed.data.format],
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(parsed.data),
        cache: 'no-store',
        redirect: 'error',
        signal,
      },
    );
    if (!response.ok)
      return json(
        'Unable to export this report.',
        [400, 401, 403, 404, 422, 429].includes(response.status)
          ? response.status
          : 502,
      );
    const type = response.headers
      .get('content-type')
      ?.split(';')[0]
      ?.trim()
      .toLowerCase();
    const allowed = [
      REPORT_EXPORT_TYPES[parsed.data.format],
      'application/octet-stream',
      ...(parsed.data.format === 'md' ? ['text/plain'] : []),
    ];
    if (!response.body || !type || !allowed.includes(type)) {
      await response.body?.cancel();
      return json('The report file is unavailable.', 502);
    }
    return new Response(response.body, {
      headers: {
        'Content-Type': REPORT_EXPORT_TYPES[parsed.data.format],
        'Content-Disposition': `attachment; filename="${parsed.data.report}-${parsed.data.startDate}-${parsed.data.endDate}.${parsed.data.format}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    return json('Unable to export this report.', signal.aborted ? 504 : 502);
  }
}
