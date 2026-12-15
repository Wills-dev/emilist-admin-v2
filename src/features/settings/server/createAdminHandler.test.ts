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
const body = {
  firstName: 'Sample',
  lastName: 'Admin',
  email: 'invite@example.invalid',
  mobile: '+2348012345678',
  department: 'Operations',
  jobTitle: 'Growth Manager',
  role: 'admin',
};
const request = (payload: unknown = body) =>
  new NextRequest('https://admin.example.invalid/api/admin/create-admin', {
    method: 'POST',
    headers: {
      origin: 'https://admin.example.invalid',
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
it('revalidates super admin then sends only the confirmed invitation fields', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  vi.mocked(getAdminCurrentUser).mockResolvedValue({
    message: 'success',
    data: { admin: { ...AUTHENTICATED_ADMIN_FIXTURE, role: 'superAdmin' } },
  });
  const upstream = vi.fn().mockResolvedValue(Response.json({ unknown: true }));
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleSettingsMutation(
        request({ ...body, token: 'ignored' }),
        'token',
        'create-admin',
      )
    ).status,
  ).toBe(204);
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/create-admin',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    method: 'POST',
    headers: { Authorization: 'Bearer token' },
    body: JSON.stringify(body),
  });
});
it('rejects invalid payload and regular-admin role without sending an invitation', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleSettingsMutation(
        request({ ...body, role: 'superAdmin' }),
        'token',
        'create-admin',
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await handleSettingsMutation(
        request({ ...body, email: 'invalid' }),
        'token',
        'create-admin',
      )
    ).status,
  ).toBe(400);
  vi.mocked(getAdminCurrentUser).mockResolvedValue({
    message: 'success',
    data: { admin: AUTHENTICATED_ADMIN_FIXTURE },
  });
  expect(
    (await handleSettingsMutation(request(), 'token', 'create-admin')).status,
  ).toBe(403);
  expect(upstream).not.toHaveBeenCalled();
});
