import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleChangePassword } from './changePasswordHandler';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
const body = {
  currentPassword: 'OldPassword123!',
  newPassword: 'NewPassword123!',
  confirmPassword: 'NewPassword123!',
};
const request = (
  payload: unknown = body,
  origin = 'https://admin.example.invalid',
) =>
  new NextRequest(
    'https://admin.example.invalid/api/admin-auth/change-password',
    {
      method: 'PATCH',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    },
  );
it('forwards exact password payload with server-only bearer token and returns no credentials', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const upstream = vi
    .fn()
    .mockResolvedValue(Response.json({ token: 'must-not-return' }));
  vi.stubGlobal('fetch', upstream);
  const response = await handleChangePassword(request(), 'token');
  expect(response.status).toBe(204);
  expect(await response.text()).toBe('');
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/change-password',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: { Authorization: 'Bearer token' },
    cache: 'no-store',
  });
});
it('rejects absent session, cross-origin requests and invalid passwords before dispatch', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect((await handleChangePassword(request())).status).toBe(401);
  expect(
    (
      await handleChangePassword(
        request(body, 'https://other.invalid'),
        'token',
      )
    ).status,
  ).toBe(403);
  for (const payload of [
    { ...body, confirmPassword: 'different' },
    { ...body, currentPassword: '' },
    {
      ...body,
      newPassword: body.currentPassword,
      confirmPassword: body.currentPassword,
    },
  ])
    expect((await handleChangePassword(request(payload), 'token')).status).toBe(
      400,
    );
  expect(upstream).not.toHaveBeenCalled();
});
it('does not expose raw backend errors', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ message: 'private backend detail' }, { status: 400 }),
      ),
  );
  const response = await handleChangePassword(request(), 'token');
  expect(response.status).toBe(400);
  expect(await response.text()).not.toContain('private backend detail');
});
