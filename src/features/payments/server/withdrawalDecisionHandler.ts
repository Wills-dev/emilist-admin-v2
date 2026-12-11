import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import {
  readSameOriginJsonRequest,
  JsonRequestError,
} from '@/lib/api/readSameOriginJsonRequest';
import {
  withdrawalDecisionSchema,
  type WithdrawalDecision,
} from '@/features/payments/schemas/withdrawalDecisionSchema';
const json = (message: string, status: number) =>
  Response.json(
    { message },
    { status, headers: { 'Cache-Control': 'private, no-store' } },
  );
export async function handleWithdrawalDecision(
  request: NextRequest,
  token: string | undefined,
  orderId: string,
  action: WithdrawalDecision,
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
        : 'Unable to read withdrawal request.',
      error instanceof JsonRequestError ? error.status : 400,
    );
  }
  const parsed = withdrawalDecisionSchema.safeParse(body);
  if (!parsed.success) return json('Enter a valid decision reason.', 400);
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json('Withdrawal decisions are not configured.', 503);
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const response = await fetch(
      `${settings.apiUrl.replace(/\/$/, '')}/admin/payments/withdrawals/${encodeURIComponent(orderId)}/${action}`,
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
        'Unable to submit this decision.',
        [400, 401, 403, 404, 409, 422, 429].includes(response.status)
          ? response.status
          : 502,
      );
    await response.body?.cancel();
    // HTTP acknowledgement does not establish completed transfer or released funds.
    return new Response(null, {
      status: 204,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return json(
      'The decision result could not be confirmed.',
      request.signal.aborted ? 499 : signal.aborted ? 504 : 502,
    );
  }
}
