import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetCustomerDetails } from './getCustomerDetailsHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const request = () =>
  new NextRequest(
    'https://admin.example.invalid/api/admin/customers/customer-id/details',
  );
it('requires a session and safe identifier before dispatch', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect(
    (await handleGetCustomerDetails(request(), undefined, 'id')).status,
  ).toBe(401);
  expect(
    (await handleGetCustomerDetails(request(), 'token', '../other')).status,
  ).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});
it('forwards the exact selected customer endpoint and accepts unknown JSON', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetCustomerDetails(
    request(),
    'token',
    'customer-id',
  );
  expect(await response.json()).toEqual(body);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/customer-id/details',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    headers: { Authorization: 'Bearer token' },
    cache: 'no-store',
  });
});

it('services uses the same authenticated transport and preserves unknown JSON', async () => {
  const { handleGetCustomerServices } =
    await import('./getCustomerDetailsHandler');
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unconfirmed: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetCustomerServices(
    request(),
    'token',
    'customer-id',
  );
  expect(await response.json()).toEqual(body);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/customer-id/services',
  );
});

it('customer jobs forwards only its documented filters and preserves unknown JSON', async () => {
  const { handleGetCustomerJobs } = await import('./getCustomerDetailsHandler');
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetCustomerJobs(
    new NextRequest(
      'https://admin.example.invalid/api/admin/customers/customer-id/jobs?page=2&limit=20&search=test&status=pending&ignored=secret',
    ),
    'token',
    'customer-id',
  );
  expect(await response.json()).toEqual(body);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/customer-id/jobs?page=2&limit=20&search=test&status=pending',
  );
});

it('customer listings forwards documented filters and preserves unknown JSON', async () => {
  const { handleGetCustomerListings } =
    await import('./getCustomerDetailsHandler');
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetCustomerListings(
    new NextRequest(
      'https://admin.example.invalid/api/admin/customers/customer-id/listings?page=2&limit=20&search=cement&status=pending&ignored=secret',
    ),
    'token',
    'customer-id',
  );
  expect(await response.json()).toEqual(body);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/customer-id/listings?page=2&limit=20&search=cement&status=pending',
  );
});

it('customer orders forwards only page, limit and status, preserving unknown JSON', async () => {
  const { handleGetCustomerOrders } =
    await import('./getCustomerDetailsHandler');
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetCustomerOrders(
    new NextRequest(
      'https://admin.example.invalid/api/admin/customers/customer-id/orders?page=2&limit=20&status=pending&search=ignored',
    ),
    'token',
    'customer-id',
  );
  expect(await response.json()).toEqual(body);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/customer-id/orders?page=2&limit=20&status=pending',
  );
});
it('forwards sales search, status and pagination through the authenticated transport', async () => {
  const { handleGetCustomerSales } =
    await import('./getCustomerDetailsHandler');
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = {
    message: 'success',
    data: { sales: [], total: 0, page: 2, limit: 20, totalPages: 0 },
  };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetCustomerSales(
    new NextRequest(
      'https://admin.example.invalid/api/admin/customers/customer-id/sales?page=2&limit=20&search=cement&status=completed&ignored=value',
    ),
    'token',
    'customer-id',
  );
  expect(await response.json()).toEqual(body);
  const url = new URL(String(upstream.mock.calls[0]?.[0]));
  expect(url.pathname).toBe('/api/v1/admin/customers/customer-id/sales');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    page: '2',
    limit: '20',
    search: 'cement',
    status: 'completed',
  });
  expect(
    (await handleGetCustomerSales(request(), undefined, 'customer-id')).status,
  ).toBe(401);
});

it('forwards documented customer transaction filters without rejecting unknown successful JSON', async () => {
  const { handleGetCustomerTransactions } =
    await import('./getCustomerDetailsHandler');
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetCustomerTransactions(
    new NextRequest(
      'https://admin.example.invalid/api/admin/customers/customer-id/transactions?page=2&limit=20&search=invoice&status=pending&type=sample-type&ignored=value',
    ),
    'token',
    'customer-id',
  );
  expect(await response.json()).toEqual(body);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/customer-id/transactions?page=2&limit=20&search=invoice&status=pending&type=sample-type',
  );
  expect(
    (await handleGetCustomerTransactions(request(), undefined, 'customer-id'))
      .status,
  ).toBe(401);
  expect(
    (
      await handleGetCustomerTransactions(
        new NextRequest('https://admin.example.invalid/transactions?page=-1'),
        'token',
        'customer-id',
      )
    ).status,
  ).toBe(400);
  expect(upstream).toHaveBeenCalledTimes(1);
});
it('requests customer subscriptions with only pagination and preserves unknown JSON', async () => {
  const { handleGetCustomerSubscriptions } =
    await import('./getCustomerDetailsHandler');
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetCustomerSubscriptions(
    new NextRequest(
      'https://admin.example.invalid/api/admin/customers/customer-id/subscriptions?page=2&limit=20&search=ignored&status=ignored&type=ignored',
    ),
    'token',
    'customer-id',
  );
  expect(await response.json()).toEqual(body);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/customer-id/subscriptions?page=2&limit=20',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    headers: { Authorization: 'Bearer token' },
    cache: 'no-store',
  });
  expect(
    (await handleGetCustomerSubscriptions(request(), undefined, 'customer-id'))
      .status,
  ).toBe(401);
  expect(
    (
      await handleGetCustomerSubscriptions(
        new NextRequest('https://admin.example.invalid/subscriptions?limit=0'),
        'token',
        'customer-id',
      )
    ).status,
  ).toBe(400);
  expect(upstream).toHaveBeenCalledTimes(1);
});
