import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import {
  readSameOriginJsonRequest,
  JsonRequestError,
} from '@/lib/api/readSameOriginJsonRequest';
import {
  customerSuspensionSchema,
  customerPasswordResetSchema,
  customerMessageSchema,
  customerReactivationSchema,
  type CustomerAccountAction,
} from '@/features/customers/schemas/customerAccountActionSchema';
const json = (message: string, status: number) =>
  Response.json(
    { message },
    { status, headers: { 'Cache-Control': 'private, no-store' } },
  );
export async function handleCustomerAccountAction(
  request: NextRequest,
  token: string | undefined,
  customerId: string,
  action: CustomerAccountAction,
) {
  if (!token || token.length > 3500 || /\s/.test(token))
    return json('Authentication required.', 401);
  if (
    !customerId ||
    customerId.length > 200 ||
    ['.', '..'].includes(customerId) ||
    /[/\\]/.test(customerId)
  )
    return json('Invalid customer identifier.', 400);
  let body: unknown;
  try {
    body = await readSameOriginJsonRequest(request);
  } catch (error) {
    return json(
      error instanceof JsonRequestError
        ? error.message
        : 'Unable to read customer request.',
      error instanceof JsonRequestError ? error.status : 400,
    );
  }
  const parsed = (
    action === 'messages'
      ? customerMessageSchema
      : action === 'password-reset'
        ? customerPasswordResetSchema
        : action === 'suspensions'
          ? customerSuspensionSchema
          : customerReactivationSchema
  ).safeParse(body);
  if (!parsed.success) return json('Enter valid account action details.', 400);
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json('Customer actions are not configured.', 503);
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const response = await fetch(
      `${settings.apiUrl.replace(/\/$/, '')}/admin/customers/${encodeURIComponent(customerId)}/${action}`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        ...(action === 'password-reset'
          ? {}
          : { body: JSON.stringify(parsed.data) }),
        cache: 'no-store',
        redirect: 'error',
        signal,
      },
    );
    if (!response.ok)
      return json(
        'Unable to submit this customer action.',
        [400, 401, 403, 404, 409, 422, 429].includes(response.status)
          ? response.status
          : 502,
      );
    await response.body?.cancel();
    // Unknown successful response payloads are not schema-rejected.
    return new Response(null, {
      status: 204,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return json(
      'The customer action result could not be confirmed.',
      request.signal.aborted ? 499 : signal.aborted ? 504 : 502,
    );
  }
}
