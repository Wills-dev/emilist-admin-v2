import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetCustomerSummary } from './getCustomerSummaryHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('requires authentication before dispatch', async () => {
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  expect(
    (
      await handleGetCustomerSummary(
        new NextRequest(
          'https://admin.example.invalid/api/admin/customers/summary',
        ),
      )
    ).status,
  ).toBe(401);
  expect(fetcher).not.toHaveBeenCalled();
});
it('uses the authenticated base URL without table filters and passes unknown JSON unchanged', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const fetcher = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', fetcher);
  const response = await handleGetCustomerSummary(
    new NextRequest(
      'https://admin.example.invalid/api/admin/customers/summary?search=test&page=2',
    ),
    'token',
  );
  expect(await response.json()).toEqual(body);
  expect(String(fetcher.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/summary',
  );
  expect(fetcher.mock.calls[0]?.[1]).toMatchObject({
    headers: { Authorization: 'Bearer token' },
    cache: 'no-store',
  });
});
