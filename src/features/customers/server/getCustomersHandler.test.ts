import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetCustomers } from './getCustomersHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('requires a session and valid pagination before dispatch', async () => {
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  expect(
    (
      await handleGetCustomers(
        new NextRequest('https://admin.example.invalid/api/admin/customers'),
      )
    ).status,
  ).toBe(401);
  expect(
    (
      await handleGetCustomers(
        new NextRequest(
          'https://admin.example.invalid/api/admin/customers?page=0',
        ),
        'token',
      )
    ).status,
  ).toBe(400);
  expect(fetcher).not.toHaveBeenCalled();
});
it('forwards documented filters and unknown successful JSON unchanged', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const fetcher = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', fetcher);
  const response = await handleGetCustomers(
    new NextRequest(
      'https://admin.example.invalid/api/admin/customers?page=2&limit=20&search=test&status=active&kyc=pending&type=expert&profileComplete=true&ignored=secret',
    ),
    'token',
  );
  expect(await response.json()).toEqual(body);
  const url = new URL(String(fetcher.mock.calls[0]?.[0]));
  expect(url.pathname).toBe('/api/v1/admin/customers');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    page: '2',
    limit: '20',
    search: 'test',
    status: 'active',
    kyc: 'pending',
    type: 'expert',
    profileComplete: 'true',
  });
});
