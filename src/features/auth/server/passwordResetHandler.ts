import 'server-only';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getAuthServerEnv } from '@/config/authServerEnv';
import {
  readSameOriginJsonRequest,
  JsonRequestError,
} from '@/lib/api/readSameOriginJsonRequest';
import {
  passwordResetSchemas,
  resetTokenSchema,
} from '@/features/auth/schemas/passwordResetSchemas';
const FLOW_COOKIE = 'emilist_admin_reset_flow';
const RESET_COOKIE = 'emilist_admin_reset';
const AUTHORIZATION_COOKIE = 'emilist_admin_reset_authorization';
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/api/admin-auth/password-reset',
});
function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
export async function handlePasswordReset(
  request: NextRequest,
  action: string,
) {
  if (!Object.hasOwn(passwordResetSchemas, action))
    return json({ message: 'Unknown recovery action.' }, 404);
  let input: unknown;
  try {
    input = await readSameOriginJsonRequest(request);
  } catch (error) {
    return json(
      { message: 'Invalid recovery request.' },
      error instanceof JsonRequestError ? error.status : 400,
    );
  }
  const parsed =
    passwordResetSchemas[action as keyof typeof passwordResetSchemas].safeParse(
      input,
    );
  if (!parsed.success)
    return json({ message: 'Check the recovery fields and try again.' }, 400);
  const values = record(parsed.data) ?? {};
  const resetToken = values.token ?? request.cookies.get(RESET_COOKIE)?.value;
  const flowId = request.cookies.get(FLOW_COOKIE)?.value;
  if (
    ['verify-authenticator', 'complete'].includes(action) &&
    (!flowId || values.flowId !== flowId)
  )
    return json(
      { message: 'A different recovery link is open. Reopen your reset link.' },
      409,
    );
  const authorization = request.cookies.get(AUTHORIZATION_COOKIE)?.value;
  if (action === 'validate' && !values.token && authorization)
    return json({ phase: 'password', flowId });
  if (
    ['validate', 'verify-authenticator'].includes(action) &&
    !resetTokenSchema.safeParse(resetToken).success
  )
    return json(
      { message: 'Open a valid reset link or request a new one.' },
      410,
    );
  if (
    action === 'complete' &&
    !resetTokenSchema.safeParse(authorization).success
  )
    return json(
      {
        message:
          'Password authorization expired. Open your reset link and verify again.',
      },
      410,
    );
  let settings: ReturnType<typeof getAuthServerEnv>;
  try {
    settings = getAuthServerEnv();
  } catch {
    return json({ message: 'Password recovery is not configured.' }, 503);
  }
  const endpoint =
    action === 'validate' ? encodeURIComponent(String(resetToken)) : action;
  const payload =
    action === 'verify-authenticator'
      ? { token: resetToken, code: values.code }
      : action === 'complete'
        ? {
            authorizationToken: authorization,
            password: values.password,
            confirmPassword: values.confirmPassword,
          }
        : parsed.data;
  const signal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(settings.timeoutMs),
  ]);
  try {
    const upstream = await fetch(
      `${settings.apiUrl.replace(/\/$/, '')}/admin/password-reset/${endpoint}`,
      {
        method: action === 'validate' ? 'GET' : 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: action === 'validate' ? undefined : JSON.stringify(payload),
        cache: 'no-store',
        redirect: 'error',
        signal,
      },
    );
    const body: unknown =
      upstream.status === 204 ? undefined : await upstream.json();
    if (!upstream.ok || record(body)?.status === 'fail') {
      const expired = [401, 410].includes(upstream.status);
      const message =
        action === 'request'
          ? 'Unable to request a reset link. Please try again later.'
          : expired || action === 'validate'
            ? 'This reset link or authorization is invalid or expired. Request a new link.'
            : action === 'verify-authenticator'
              ? 'Unable to verify. Check the current authenticator code and try again.'
              : 'Unable to reset the password. Meet all password requirements and do not reuse your last five passwords.';
      const result = json(
        { message },
        [400, 401, 403, 404, 409, 410, 422, 429].includes(upstream.status)
          ? upstream.status
          : 502,
      );
      if (expired) {
        result.cookies.set(RESET_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
        result.cookies.set(AUTHORIZATION_COOKIE, '', {
          ...cookieOptions(),
          maxAge: 0,
        });
      }
      return result;
    }
    if (action === 'request')
      return json({
        message:
          'If an eligible account exists, a reset link will be emailed. The link expires after 30 minutes.',
      });
    const nextFlowId = action === 'validate' ? crypto.randomUUID() : flowId;
    const response = json({
      flowId: nextFlowId,
      phase:
        action === 'complete'
          ? 'complete'
          : action === 'validate'
            ? 'verify'
            : 'password',
    });
    if (action === 'validate') {
      response.cookies.set(FLOW_COOKIE, String(nextFlowId), {
        ...cookieOptions(),
        maxAge: 1800,
      });
      response.cookies.set(RESET_COOKIE, String(resetToken), {
        ...cookieOptions(),
        maxAge: 1800,
      });
      response.cookies.set(AUTHORIZATION_COOKIE, '', {
        ...cookieOptions(),
        maxAge: 0,
      });
    }
    if (action === 'verify-authenticator') {
      response.cookies.set(FLOW_COOKIE, String(flowId), {
        ...cookieOptions(),
        maxAge: 600,
      });
      const token =
        record(record(body)?.data)?.authorizationToken ??
        record(body)?.authorizationToken;
      if (!resetTokenSchema.safeParse(token).success)
        return json(
          {
            message:
              'Password authorization could not be confirmed. Verify again.',
          },
          502,
        );
      response.cookies.set(AUTHORIZATION_COOKIE, String(token), {
        ...cookieOptions(),
        maxAge: 600,
      });
      response.cookies.set(RESET_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
    }
    if (action === 'complete') {
      response.cookies.set(FLOW_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
      response.cookies.set(RESET_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
      response.cookies.set(AUTHORIZATION_COOKIE, '', {
        ...cookieOptions(),
        maxAge: 0,
      });
    }
    return response;
  } catch {
    return json(
      {
        message:
          'The recovery result could not be confirmed. Reload before trying again.',
      },
      request.signal.aborted ? 499 : signal.aborted ? 504 : 502,
    );
  }
}
