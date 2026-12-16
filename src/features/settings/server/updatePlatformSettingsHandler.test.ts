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
  new NextRequest('https://admin.example.invalid/api/admin/settings/platform', {
    method: 'PATCH',
    headers: {
      origin: 'https://admin.example.invalid',
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
it('sends only supplied editable fields with the exact PATCH endpoint', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  vi.mocked(getAdminCurrentUser).mockResolvedValue({
    message: 'success',
    data: { admin: { ...AUTHENTICATED_ADMIN_FIXTURE, role: 'superAdmin' } },
  });
  const upstream = vi.fn().mockResolvedValue(Response.json({ unknown: true }));
  vi.stubGlobal('fetch', upstream);
  const body = { vat: 7.5, costPerClick: 0, email: 'support@example.invalid' };
  expect(
    (
      await handleSettingsMutation(
        request({ ...body, _id: 'ignored' }),
        'token',
        'platform',
      )
    ).status,
  ).toBe(204);
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/settings/platform',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: { Authorization: 'Bearer token' },
  });
});
it('rejects invalid values and denies non-super-admin writes', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  for (const body of [
    {},
    { vat: 101 },
    { costPerDay: -1 },
    { email: 'invalid' },
    { minimumWithdrawalAmount: 20, maximumWithdrawalAmount: 10 },
  ])
    expect(
      (await handleSettingsMutation(request(body), 'token', 'platform')).status,
    ).toBe(400);
  vi.mocked(getAdminCurrentUser).mockResolvedValue({
    message: 'success',
    data: { admin: AUTHENTICATED_ADMIN_FIXTURE },
  });
  expect(
    (await handleSettingsMutation(request({ vat: 5 }), 'token', 'platform'))
      .status,
  ).toBe(403);
  expect(upstream).not.toHaveBeenCalled();
});
