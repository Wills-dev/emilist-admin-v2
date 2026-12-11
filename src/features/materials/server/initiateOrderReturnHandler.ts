import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import {
  readSameOriginJsonRequest,
  JsonRequestError,
} from '@/lib/api/readSameOriginJsonRequest';
import { orderReturnSchema } from '@/features/materials/schemas/orderReturnSchema';
const json = (message: string, status: number) =>
  Response.json(
    { message },
    { status, headers: { 'Cache-Control': 'private, no-store' } },
  );
export async function handleInitiateOrderReturn(
  request: NextRequest,
  token: string | undefined,
  orderId: string,
) {
  if (!token || token.length > 3500 || /\s/.test(token))
    return json('Authentication required.', 401);
  if (
    !orderId ||
    orderId.length > 200 ||
    ['.', '..'].includes(orderId) ||
    /[/\\]/.test(orderId)
  )
    return json('Invalid order identifier.', 400);
  let body: unknown;
  try {
    body = await readSameOriginJsonRequest(request);
  } catch (error) {
    return json(
      error instanceof JsonRequestError
        ? error.message
        : 'Unable to read return request.',
      error instanceof JsonRequestError ? error.status : 400,
    );
  }
  const parsed = orderReturnSchema.safeParse(body);
  if (!parsed.success) return json('Enter a valid return reason.', 400);
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json('Order returns are not configured.', 503);
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const response = await fetch(
      `${settings.apiUrl.replace(/\/$/, '')}/admin/materials/orders/${encodeURIComponent(orderId)}/returns`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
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
        'Unable to submit this return.',
        [400, 401, 403, 404, 409, 422, 429].includes(response.status)
          ? response.status
          : 502,
      );
    await response.body?.cancel();
    // HTTP acknowledgement only: no refund amount or completed stock change is inferred.
    return new Response(null, {
      status: 204,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return json(
      'The return result could not be confirmed.',
      request.signal.aborted ? 499 : signal.aborted ? 504 : 502,
    );
  }
}
