import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import { materialSummaryFiltersSchema } from '@/features/materials/schemas/materialSummaryFilters';

const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
export async function handleGetMaterialSummary(
  request: NextRequest,
  token?: string,
) {
  if (!token || token.length > 3500 || /\s/.test(token))
    return json({ message: 'Authentication required.' }, 401);
  const filters = materialSummaryFiltersSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!filters.success)
    return json({ message: 'Invalid summary filters.' }, 400);
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json({ message: 'Material summary is not configured.' }, 503);
  }
  const url = new URL(
    `${settings.apiUrl.replace(/\/$/, '')}/admin/materials/summary`,
  );
  for (const [key, value] of Object.entries(filters.data))
    url.searchParams.set(key, String(value));
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
      redirect: 'error',
      signal,
    });
    if (!response.ok)
      return json(
        { message: 'Unable to load material summary.' },
        [400, 401, 403, 404, 429].includes(response.status)
          ? response.status
          : 502,
      );
    const body: unknown = await response.json();
    return json(body, response.status);
  } catch {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    return json(
      { message: 'Unable to load material summary.' },
      signal.aborted ? 504 : 502,
    );
  }
}
