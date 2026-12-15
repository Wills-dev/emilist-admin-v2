import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
vi.mock('@/features/auth/server/adminAuthTransport', () => ({
  getAdminCurrentUser: vi.fn(),
}));
import { getAdminCurrentUser } from '@/features/auth/server/adminAuthTransport';
import { AUTHENTICATED_ADMIN_FIXTURE } from '@/features/auth/test/adminLoginResponseFixture';
import { handleUpdateSubscriptionPlans } from './updateSubscriptionPlansHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.mocked(getAdminCurrentUser).mockReset();
});
const payload = {
  plans: [
    { name: 'Basic', price: 0, isActive: false },
    { name: 'Silver', price: 24000, isActive: true },
  ],
};
const request = (
  body: unknown = payload,
  origin = 'https://admin.example.invalid',
) =>
  new NextRequest(
    'https://admin.example.invalid/api/admin/settings/subscriptions',
    {
      method: 'PATCH',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    },
  );
it('revalidates super admin before forwarding exactly the plan PATCH', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  vi.mocked(getAdminCurrentUser).mockResolvedValue({
    message: 'success',
    data: { admin: { ...AUTHENTICATED_ADMIN_FIXTURE, role: 'superAdmin' } },
  });
  const upstream = vi.fn().mockResolvedValue(Response.json({ unknown: true }));
  vi.stubGlobal('fetch', upstream);
  expect((await handleUpdateSubscriptionPlans(request(), 'token')).status).toBe(
    204,
  );
  expect(getAdminCurrentUser).toHaveBeenCalledWith(
    'token',
    expect.any(AbortSignal),
  );
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/settings/subscriptions',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    method: 'PATCH',
    headers: { Authorization: 'Bearer token' },
    body: JSON.stringify(payload),
  });
});
it('denies regular and invalid sessions without writing', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect((await handleUpdateSubscriptionPlans(request())).status).toBe(401);
  vi.mocked(getAdminCurrentUser).mockResolvedValue({
    message: 'success',
    data: { admin: AUTHENTICATED_ADMIN_FIXTURE },
  });
  expect((await handleUpdateSubscriptionPlans(request(), 'token')).status).toBe(
    403,
  );
  vi.mocked(getAdminCurrentUser).mockResolvedValue({
    data: { role: 'superAdmin' },
  });
  expect((await handleUpdateSubscriptionPlans(request(), 'token')).status).toBe(
    403,
  );
  expect(upstream).not.toHaveBeenCalled();
});
it('rejects cross-origin, negative prices, duplicate names and nonboolean availability', async () => {
  expect(
    (
      await handleUpdateSubscriptionPlans(
        request(payload, 'https://other.invalid'),
        'token',
      )
    ).status,
  ).toBe(403);
  for (const body of [
    { plans: [{ name: 'Basic', price: -1, isActive: true }] },
    { plans: [payload.plans[0], payload.plans[0]] },
    { plans: [{ name: 'Basic', price: 0, isActive: 'true' }] },
  ])
    expect(
      (await handleUpdateSubscriptionPlans(request(body), 'token')).status,
    ).toBe(400);
  expect(getAdminCurrentUser).not.toHaveBeenCalled();
});
