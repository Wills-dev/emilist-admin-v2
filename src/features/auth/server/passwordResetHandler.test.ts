import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handlePasswordReset } from './passwordResetHandler';
const upstream = vi.fn<typeof fetch>();
const flowId = 'a02b8e69-20f1-4c37-8492-ac0c8c05cfc2';
function request(
  body: unknown,
  cookies = '',
  origin = 'https://admin.example.invalid',
) {
  return new NextRequest(
    'https://admin.example.invalid/api/admin-auth/password-reset/test',
    {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json', cookie: cookies },
      body: JSON.stringify(body),
    },
  );
}
beforeEach(() => {
  vi.stubGlobal('fetch', upstream);
  upstream.mockReset();
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('requests a generic reset email through the existing base URL without exposing account details', async () => {
  upstream.mockResolvedValue(
    Response.json({ email: 'private', eligible: true }),
  );
  const result = await handlePasswordReset(
    request({ email: 'synthetic@example.invalid' }),
    'request',
  );
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/password-reset/request',
  );
  expect(upstream.mock.calls[0]?.[1]?.body).toBe(
    JSON.stringify({ email: 'synthetic@example.invalid' }),
  );
  expect(await result.text()).toContain('If an eligible account exists');
  expect(result.headers.get('cache-control')).toBe('private, no-store');
});
it('validates the link via GET and stores only HttpOnly scoped cookies', async () => {
  upstream.mockResolvedValue(Response.json({ message: 'success' }));
  const result = await handlePasswordReset(
    request({ token: 'synthetic-reset-token' }),
    'validate',
  );
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/password-reset/synthetic-reset-token',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    method: 'GET',
    cache: 'no-store',
    redirect: 'error',
  });
  expect(result.cookies.get('emilist_admin_reset')?.value).toBe(
    'synthetic-reset-token',
  );
  expect(result.headers.get('set-cookie')).toContain('HttpOnly');
  expect(result.headers.get('set-cookie')).toContain('SameSite=strict');
  expect(await result.text()).not.toContain('synthetic-reset-token');
});
it('verifies the authenticator with the reset token and keeps authorization server-only for ten minutes', async () => {
  upstream.mockResolvedValue(
    Response.json({ data: { authorizationToken: 'synthetic-authorization' } }),
  );
  const result = await handlePasswordReset(
    request(
      { code: '123456', flowId },
      `emilist_admin_reset=synthetic-reset; emilist_admin_reset_flow=${flowId}`,
    ),
    'verify-authenticator',
  );
  expect(upstream.mock.calls[0]?.[1]?.body).toBe(
    JSON.stringify({ token: 'synthetic-reset', code: '123456' }),
  );
  expect(result.cookies.get('emilist_admin_reset_authorization')).toMatchObject(
    { value: 'synthetic-authorization', maxAge: 600 },
  );
  expect(await result.text()).not.toContain('synthetic-authorization');
});
it('completes with the server authorization and exact password payload, then clears recovery cookies', async () => {
  upstream.mockResolvedValue(new Response(null, { status: 204 }));
  const result = await handlePasswordReset(
    request(
      {
        flowId,
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      },
      `emilist_admin_reset_authorization=synthetic-auth; emilist_admin_reset_flow=${flowId}`,
    ),
    'complete',
  );
  expect(upstream.mock.calls[0]?.[1]?.body).toBe(
    JSON.stringify({
      authorizationToken: 'synthetic-auth',
      password: 'NewPassword123!',
      confirmPassword: 'NewPassword123!',
    }),
  );
  expect(result.cookies.get('emilist_admin_reset_authorization')?.maxAge).toBe(
    0,
  );
  expect(await result.json()).toMatchObject({ phase: 'complete' });
});
it('rejects cross-origin requests, missing authorization, invalid passwords and changed recovery flows before dispatch', async () => {
  expect(
    (
      await handlePasswordReset(
        request(
          { email: 'synthetic@example.invalid' },
          '',
          'https://other.invalid',
        ),
        'request',
      )
    ).status,
  ).toBe(403);
  expect(
    (
      await handlePasswordReset(
        request({ flowId, password: 'weak', confirmPassword: 'weak' }),
        'complete',
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await handlePasswordReset(
        request({ code: '123456', flowId }, 'emilist_admin_reset=token'),
        'verify-authenticator',
      )
    ).status,
  ).toBe(409);
  expect(
    (
      await handlePasswordReset(
        request(
          {
            flowId,
            password: 'NewPassword123!',
            confirmPassword: 'NewPassword123!',
          },
          `emilist_admin_reset_flow=${flowId}`,
        ),
        'complete',
      )
    ).status,
  ).toBe(410);
  expect(upstream).not.toHaveBeenCalled();
});
it('fails safely on expired links, invalid codes, password-history rejection and missing authorization responses', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'private reset details' }, { status: 410 }),
  );
  const expired = await handlePasswordReset(
    request({ token: 'expired' }),
    'validate',
  );
  expect(expired.status).toBe(410);
  expect(await expired.text()).not.toContain('private');
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'private invalid code' }, { status: 422 }),
  );
  expect(
    (
      await handlePasswordReset(
        request(
          { code: '123456', flowId },
          `emilist_admin_reset=token; emilist_admin_reset_flow=${flowId}`,
        ),
        'verify-authenticator',
      )
    ).status,
  ).toBe(422);
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'private history' }, { status: 400 }),
  );
  const history = await handlePasswordReset(
    request(
      {
        flowId,
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      },
      `emilist_admin_reset_authorization=token; emilist_admin_reset_flow=${flowId}`,
    ),
    'complete',
  );
  expect(history.status).toBe(400);
  expect(await history.text()).toContain('last five passwords');
  upstream.mockResolvedValueOnce(Response.json({ data: {} }));
  const missing = await handlePasswordReset(
    request(
      { code: '123456', flowId },
      `emilist_admin_reset=token; emilist_admin_reset_flow=${flowId}`,
    ),
    'verify-authenticator',
  );
  expect(missing.status).toBe(502);
  expect(
    missing.cookies.get('emilist_admin_reset_authorization'),
  ).toBeUndefined();
});
it('resumes the password step without returning authorization credentials', async () => {
  const result = await handlePasswordReset(
    request(
      {},
      `emilist_admin_reset_authorization=token; emilist_admin_reset_flow=${flowId}`,
    ),
    'validate',
  );
  expect(await result.json()).toEqual({ phase: 'password', flowId });
  expect(upstream).not.toHaveBeenCalled();
});
