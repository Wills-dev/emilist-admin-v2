import 'server-only';
import type { NextRequest } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import { getAdminCurrentUser } from '@/features/auth/server/adminAuthTransport';
import { backendCurrentUserSchema } from '@/features/auth/schemas/currentUserSchema';
import { AuthServerError } from '@/features/auth/server/authServerError';
import {
  readSameOriginJsonRequest,
  JsonRequestError,
} from '@/lib/api/readSameOriginJsonRequest';
import { updateSubscriptionPlansSchema } from '@/features/settings/schemas/updateSubscriptionPlansSchema';
const json = (message: string, status: number) =>
  Response.json(
    { message },
    { status, headers: { 'Cache-Control': 'private, no-store' } },
  );
export async function handleUpdateSubscriptionPlans(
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
        : 'Invalid plan update.',
      error instanceof JsonRequestError ? error.status : 400,
    );
  }
  const parsed = updateSubscriptionPlansSchema.safeParse(body);
  if (!parsed.success)
    return json('Enter valid plan prices and availability.', 400);
  try {
    const actor = backendCurrentUserSchema.safeParse(
      await getAdminCurrentUser(token, request.signal),
    );
    if (!actor.success || actor.data.role !== 'superAdmin')
      return json('Super admin access is required.', 403);
  } catch (error) {
    return json(
      'Unable to verify administrative access.',
      error instanceof AuthServerError &&
        [401, 403, 499, 503, 504].includes(error.status)
        ? error.status
        : 502,
    );
  }
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json('Subscription updates are not configured.', 503);
  }
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const response = await fetch(
      `${settings.apiUrl.replace(/\/$/, '')}/admin/settings/subscriptions`,
      {
        method: 'PATCH',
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
        'Unable to update subscription plans.',
        [400, 401, 403, 404, 409, 422, 429].includes(response.status)
          ? response.status
          : 502,
      );
    await response.body?.cancel();
    return new Response(null, {
      status: 204,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return json(
      'The subscription update result could not be confirmed.',
      request.signal.aborted ? 499 : signal.aborted ? 504 : 502,
    );
  }
}
