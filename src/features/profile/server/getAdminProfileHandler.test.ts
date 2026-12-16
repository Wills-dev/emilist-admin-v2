import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetAdminProfile } from './getAdminProfileHandler';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it('requests the signed-in profile and documented activity filters without response rejection', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetAdminProfile(
    new NextRequest(
      'https://admin.example.invalid/api/admin/profile?page=2&limit=20&hours=48&search=ignored',
    ),
    'token',
  );
  expect(await response.json()).toEqual(body);
  expect(upstream.mock.calls[0]?.[0].toString()).toBe(
    'https://backend.example.invalid/api/v1/admin/profile?page=2&limit=20&hours=48',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    headers: { Authorization: 'Bearer token' },
    cache: 'no-store',
  });
});
it('omits hours by default and rejects invalid filters and absent sessions', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const upstream = vi.fn().mockResolvedValue(Response.json({}));
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleGetAdminProfile(
        new NextRequest('https://admin.example.invalid/api/admin/profile'),
      )
    ).status,
  ).toBe(401);
  for (const query of ['page=0', 'limit=-1', 'hours=0', 'hours=1.5'])
    expect(
      (
        await handleGetAdminProfile(
          new NextRequest(
            `https://admin.example.invalid/api/admin/profile?${query}`,
          ),
          'token',
        )
      ).status,
    ).toBe(400);
  await handleGetAdminProfile(
    new NextRequest('https://admin.example.invalid/api/admin/profile'),
    'token',
  );
  expect(upstream.mock.calls[0]?.[0].toString()).toBe(
    'https://backend.example.invalid/api/v1/admin/profile?page=1&limit=10',
  );
  expect(upstream).toHaveBeenCalledTimes(1);
});
