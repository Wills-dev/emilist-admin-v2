import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetMaterialOrders } from './getMaterialOrdersHandler';
const upstream = vi.fn<typeof fetch>();
const request = (query = '') =>
  new NextRequest(
    `https://admin.example.invalid/api/admin/materials/orders${query}`,
  );
beforeEach(() => {
  upstream.mockReset();
  vi.stubGlobal('fetch', upstream);
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('requires a session before dispatch', async () => {
  expect((await handleGetMaterialOrders(request())).status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});
it('forwards the five documented filters, drops unsupported filters and preserves unknown JSON', async () => {
  const body = { message: 'success', data: { unknownOrderShape: true } };
  upstream.mockResolvedValueOnce(Response.json(body));
  const result = await handleGetMaterialOrders(
    request(
      '?page=2&limit=20&search=sample&deliveryStatus=sample-delivery&paymentStatus=sample-payment&productId=ignored',
    ),
    'session-token',
  );
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual(body);
  expect(result.headers.get('cache-control')).toBe('private, no-store');
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/materials/orders?page=2&limit=20&search=sample&deliveryStatus=sample-delivery&paymentStatus=sample-payment',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    headers: { Authorization: 'Bearer session-token' },
    cache: 'no-store',
    redirect: 'error',
  });
});
it.each(['?page=0', '?limit=1.5', `?paymentStatus=${'x'.repeat(101)}`])(
  'rejects invalid filters %s before dispatch',
  async (query) => {
    expect(
      (await handleGetMaterialOrders(request(query), 'token')).status,
    ).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  },
);
it('defaults to page one and ten rows with no empty filters', async () => {
  upstream.mockResolvedValueOnce(Response.json({ arbitrary: 'response' }));
  expect((await handleGetMaterialOrders(request(), 'token')).status).toBe(200);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/materials/orders?page=1&limit=10',
  );
});
it('preserves permission failures without exposing upstream details', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'private' }, { status: 403 }),
  );
  const result = await handleGetMaterialOrders(request(), 'token');
  expect(result.status).toBe(403);
  expect(await result.json()).toEqual({
    message: 'Unable to load material orders.',
  });
});

it('fetches only the documented order details path and four supported filters', async () => {
  const { handleGetMaterialCollection } =
    await import('./getMaterialCollectionHandler');
  const body = { message: 'success', data: { unknownOrderDetails: true } };
  upstream.mockResolvedValueOnce(Response.json(body));
  const result = await handleGetMaterialCollection(
    request(
      '?page=2&limit=5&search=quality&productId=selected-product&deliveryStatus=ignored',
    ),
    'session-token',
    'orders',
    'sample order',
  );
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual(body);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/materials/orders/sample%20order/details?page=2&limit=5&search=quality&productId=selected-product',
  );
});
it.each(['.', '..', 'other/order', 'other\\order', ''])(
  'rejects unsafe order detail identifiers %s before dispatch',
  async (id) => {
    const { handleGetMaterialCollection } =
      await import('./getMaterialCollectionHandler');
    expect(
      (await handleGetMaterialCollection(request(), 'token', 'orders', id))
        .status,
    ).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  },
);
it('rejects invalid order-detail query filters before dispatch', async () => {
  const { handleGetMaterialCollection } =
    await import('./getMaterialCollectionHandler');
  expect(
    (
      await handleGetMaterialCollection(
        request('?limit=0'),
        'token',
        'orders',
        'sample-order',
      )
    ).status,
  ).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});

it('fetches product orders with only the confirmed filters and preserves unknown responses', async () => {
  const { handleGetMaterialCollection } =
    await import('./getMaterialCollectionHandler');
  const body = { data: { unconfirmed: [] } };
  upstream.mockResolvedValueOnce(Response.json(body));
  const result = await handleGetMaterialCollection(
    request(
      '?search=cement&deliveryStatus=delivered&paymentStatus=paid&page=2&limit=20',
    ),
    'token',
    'products',
    'product-1',
    true,
  );
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual(body);
  expect(String(upstream.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/materials/products/product-1/orders?search=cement&deliveryStatus=delivered&paymentStatus=paid',
  );
});
