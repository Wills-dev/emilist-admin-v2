import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetSettings } from './getSettingsHandler';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it('uses the shared backend base, trims search and passes unknown successful JSON unchanged', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetSettings(
    new NextRequest(
      'https://admin.example.invalid/api/admin/settings?search=%20sample%20&status=ignored',
    ),
    'token',
  );
  expect(await response.json()).toEqual(body);
  expect(upstream.mock.calls[0]?.[0].toString()).toBe(
    'https://backend.example.invalid/api/v1/admin/settings?search=sample',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    headers: { Authorization: 'Bearer token' },
    cache: 'no-store',
  });
});
it('omits default search and requires authentication and valid search', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const upstream = vi.fn().mockResolvedValue(Response.json({}));
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleGetSettings(
        new NextRequest('https://admin.example.invalid/api/admin/settings'),
      )
    ).status,
  ).toBe(401);
  expect(
    (
      await handleGetSettings(
        new NextRequest(
          `https://admin.example.invalid/api/admin/settings?search=${'x'.repeat(201)}`,
        ),
        'token',
      )
    ).status,
  ).toBe(400);
  await handleGetSettings(
    new NextRequest('https://admin.example.invalid/api/admin/settings'),
    'token',
  );
  expect(upstream.mock.calls[0]?.[0].toString()).toBe(
    'https://backend.example.invalid/api/v1/admin/settings',
  );
  expect(upstream).toHaveBeenCalledTimes(1);
});
