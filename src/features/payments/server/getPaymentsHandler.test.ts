import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetPayments, handleGetWithdrawals } from './getPaymentsHandler';
const upstream = vi.fn<typeof fetch>();
const request = (query = '') =>
  new NextRequest(`https://admin.example.invalid/api/admin/payments${query}`);
beforeEach(() => {
  vi.stubGlobal('fetch', upstream);
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('rejects anonymous requests before dispatch', async () => {
  expect((await handleGetPayments(request())).status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});
it.each([
  '?page=0',
  '?limit=1.5',
  '?currency=CAD',
  '?startDate=2026-02-30',
  '?startDate=2026-12-10&endDate=2026-12-01',
])('rejects invalid query %s', async (query) => {
  expect((await handleGetPayments(request(query), 'token')).status).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});
it('forwards only documented filters and preserves unknown JSON without schema rejection', async () => {
  const body = { message: 'success', data: { unconfirmed: true } };
  upstream.mockResolvedValueOnce(Response.json(body));
  const response = await handleGetPayments(
    request(
      '?page=2&limit=20&search=hello&status=pending&type=credit&paymentMethod=wallet&serviceType=job&currency=EUR&startDate=2026-11-01&endDate=2026-11-30&range=7d&secret=ignored',
    ),
    'token',
  );
  expect(await response.json()).toEqual(body);
  const url = new URL(String(upstream.mock.calls[0]?.[0]));
  expect(url.pathname).toBe('/api/v1/admin/payments');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    page: '2',
    limit: '20',
    search: 'hello',
    status: 'pending',
    type: 'credit',
    paymentMethod: 'wallet',
    serviceType: 'job',
    currency: 'EUR',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
  });
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    headers: { Authorization: 'Bearer token' },
    cache: 'no-store',
    redirect: 'error',
  });
});
it('keeps backend details private', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ secret: 'private' }, { status: 403 }),
  );
  const response = await handleGetPayments(request(), 'token');
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({
    message: 'Unable to load payments.',
  });
});

it('does not add a currency filter by default', async () => {
  upstream.mockResolvedValueOnce(Response.json({ data: { transactions: [] } }));
  await handleGetPayments(request(), 'token');
  expect(
    new URL(String(upstream.mock.calls[0]?.[0])).searchParams.has('currency'),
  ).toBe(false);
});

it('withdrawals forwards only its documented queries without rejecting unknown JSON', async () => {
  const body = { message: 'success', data: { unconfirmed: true } };
  upstream.mockResolvedValueOnce(Response.json(body));
  const response = await handleGetWithdrawals(
    request(
      '?page=2&limit=20&search=test&status=pending&currency=GBP&startDate=2026-11-01&endDate=2026-11-30&type=DEBIT&paymentMethod=Card&serviceType=Job',
    ),
    'token',
  );
  expect(await response.json()).toEqual(body);
  const url = new URL(String(upstream.mock.calls[0]?.[0]));
  expect(url.pathname).toBe('/api/v1/admin/payments/withdrawals');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    page: '2',
    limit: '20',
    search: 'test',
    status: 'pending',
    currency: 'GBP',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
  });
});
it('withdrawals requires authentication before dispatch', async () => {
  expect((await handleGetWithdrawals(request())).status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});
