import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
vi.mock('@/features/auth/server/adminAuthTransport', () => ({
  getAdminCurrentUser: vi.fn(),
}));
import { getAdminCurrentUser } from '@/features/auth/server/adminAuthTransport';
import { AUTHENTICATED_ADMIN_FIXTURE } from '@/features/auth/test/adminLoginResponseFixture';
import { handleSettingsMutation } from './settingsMutationHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.mocked(getAdminCurrentUser).mockReset();
});
const request = (body: unknown) =>
  new NextRequest(
    'https://admin.example.invalid/api/admin/settings/spotlight',
    {
      method: 'PUT',
      headers: {
        origin: 'https://admin.example.invalid',
        'content-type': 'application/json',
      },
      body: JSON.stringify(body),
    },
  );
it('validates the super admin session and forwards the exact spotlight PUT, allowing the same user for both roles', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  vi.mocked(getAdminCurrentUser).mockResolvedValue({
    message: 'success',
    data: { admin: { ...AUTHENTICATED_ADMIN_FIXTURE, role: 'superAdmin' } },
  });
  const upstream = vi.fn().mockResolvedValue(Response.json({ unknown: true }));
  vi.stubGlobal('fetch', upstream);
  const body = { expertUserId: 'sample-user', merchantUserId: 'sample-user' };
  expect(
    (await handleSettingsMutation(request(body), 'token', 'spotlight')).status,
  ).toBe(204);
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/settings/spotlight',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    method: 'PUT',
    body: JSON.stringify(body),
    headers: { Authorization: 'Bearer token' },
  });
});
it('rejects missing selections, unsafe identifiers and non-super-admin roles before PUT', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleSettingsMutation(
        request({ expertUserId: 'one' }),
        'token',
        'spotlight',
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await handleSettingsMutation(
        request({ expertUserId: '../one', merchantUserId: 'two' }),
        'token',
        'spotlight',
      )
    ).status,
  ).toBe(400);
  vi.mocked(getAdminCurrentUser).mockResolvedValue({
    message: 'success',
    data: { admin: AUTHENTICATED_ADMIN_FIXTURE },
  });
  expect(
    (
      await handleSettingsMutation(
        request({ expertUserId: 'one', merchantUserId: 'two' }),
        'token',
        'spotlight',
      )
    ).status,
  ).toBe(403);
  expect(upstream).not.toHaveBeenCalled();
});
