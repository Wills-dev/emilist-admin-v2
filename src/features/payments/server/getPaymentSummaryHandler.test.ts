import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetPaymentSummary } from './getPaymentSummaryHandler';
const upstream = vi.fn<typeof fetch>();
const request = (query = '') =>
  new NextRequest(
    `https://admin.example.invalid/api/admin/payments/summary${query}`,
  );
beforeEach(() => {
  vi.stubGlobal('fetch', upstream);
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('requires a session and rejects unsupported currency before dispatch', async () => {
  expect((await handleGetPaymentSummary(request())).status).toBe(401);
  expect(
    (await handleGetPaymentSummary(request('?currency=CAD'), 'token')).status,
  ).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});
it.each(['NGN', 'GBP', 'USD', 'EUR'])(
  'forwards range and %s without rejecting unknown responses',
  async (currency) => {
    const body = { message: 'success', data: { unknownShape: true } };
    upstream.mockResolvedValueOnce(Response.json(body));
    const response = await handleGetPaymentSummary(
      request(`?range=7d&currency=${currency}&search=ignored`),
      'token',
    );
    expect(await response.json()).toEqual(body);
    expect(String(upstream.mock.calls[0]?.[0])).toBe(
      `https://backend.example.invalid/api/v1/admin/payments/summary?range=7d&currency=${currency}`,
    );
    expect(upstream.mock.calls[0]?.[1]).toMatchObject({
      headers: { Authorization: 'Bearer token' },
      cache: 'no-store',
    });
  },
);
it('normalizes errors without exposing backend details', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ secret: 'private' }, { status: 403 }),
  );
  const response = await handleGetPaymentSummary(request(), 'token');
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({
    message: 'Unable to load payment summary.',
  });
});

it('omits range upstream for All while preserving currency', async () => {
  upstream.mockResolvedValueOnce(Response.json({ data: {} }));
  await handleGetPaymentSummary(request('?currency=EUR'), 'token');
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/payments/summary?currency=EUR',
  );
});
