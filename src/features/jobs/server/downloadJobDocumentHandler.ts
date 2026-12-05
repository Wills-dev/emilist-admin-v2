import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import {
  jobDocumentFilename,
  type JobDocumentKind,
} from '@/features/jobs/helpers/jobDocumentFilename';
const json = (message: string, status: number) =>
  Response.json(
    { message },
    { status, headers: { 'Cache-Control': 'private, no-store' } },
  );
export async function handleDownloadJobDocument(
  request: NextRequest,
  token: string | undefined,
  jobId: string,
  documentId: string,
  kind: JobDocumentKind,
) {
  if (!token || token.length > 3500 || /\s/.test(token))
    return json('Authentication required.', 401);
  if (
    [jobId, documentId].some(
      (id) =>
        !id || id.length > 200 || ['.', '..'].includes(id) || /[/\\]/.test(id),
    )
  )
    return json(`Invalid ${kind} identifier.`, 400);
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json('PDF downloads are not configured.', 503);
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const response = await fetch(
      `${settings.apiUrl.replace(/\/$/, '')}/admin/jobs/${encodeURIComponent(jobId)}/${kind === 'invoice' ? 'invoices' : 'payments'}/${encodeURIComponent(documentId)}/${kind === 'invoice' ? 'download' : 'receipt'}`,
      {
        headers: {
          Accept: 'application/pdf',
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
        redirect: 'error',
        signal,
      },
    );
    if (!response.ok)
      return json(
        `Unable to download this ${kind}.`,
        [400, 401, 403, 404, 429].includes(response.status)
          ? response.status
          : 502,
      );
    const type = response.headers
      .get('content-type')
      ?.split(';')[0]
      ?.trim()
      .toLowerCase();
    if (
      !response.body ||
      (type !== 'application/pdf' && type !== 'application/octet-stream')
    ) {
      await response.body?.cancel();
      return json(`The ${kind} PDF is unavailable.`, 502);
    }
    return new Response(response.body, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${jobDocumentFilename(kind, documentId)}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    return json(`Unable to download this ${kind}.`, signal.aborted ? 504 : 502);
  }
}
