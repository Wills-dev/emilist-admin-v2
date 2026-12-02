import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetMaterialProducts } from './getMaterialProductsHandler';

const upstream = vi.fn<typeof fetch>();
const body = {
  message: 'success',
  data: {
    products: [
      {
        _id: 'product-1',
        name: 'Sample product',
        status: 'active',
        createdAt: '2026-11-20T10:30:00.000Z',
        privateNote: 'not for browser',
      },
    ],
    pagination: {
      currentPage: 2,
      pageSize: 10,
      totalRecords: 12,
      totalPages: 2,
      hasNextPage: false,
      hasPreviousPage: true,
    },
  },
};
const request = (query = '') =>
  new NextRequest(
    `https://admin.example.invalid/api/admin/materials/products${query}`,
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

it('requires a session without sending anonymous upstream requests', async () => {
  expect((await handleGetMaterialProducts(request())).status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});

it.each(['.', '..', 'other/product'])(
  'rejects product path traversal %s before dispatch',
  async (productId) => {
    expect(
      (await handleGetMaterialProducts(request(), 'token', productId)).status,
    ).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  },
);

it('fetches only the documented product details path and supported query filters', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'success', data: { details: [] } }),
  );
  const response = await handleGetMaterialProducts(
    request('?search=sample&merchantId=ignored&status=listed'),
    'session-token',
    'sample product',
  );
  expect(response.status).toBe(200);
  const call = upstream.mock.calls[0];
  if (!call) throw new Error('Expected upstream request');
  expect(String(call[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/materials/products/sample%20product/details?page=1&limit=10&search=sample',
  );
  expect(call[1]).toMatchObject({
    headers: { Authorization: 'Bearer session-token' },
    cache: 'no-store',
    redirect: 'error',
  });
});
it('forwards all six documented filters using a private bearer token and preserves backend JSON', async () => {
  upstream.mockResolvedValueOnce(Response.json(body));
  const response = await handleGetMaterialProducts(
    request(
      '?page=2&limit=10&search=cement&status=active&category=building&merchantId=64e1a2b3c4d5e6f7a8b9c0d1&untrusted=ignored',
    ),
    'session-token',
  );
  expect(response.status).toBe(200);
  const call = upstream.mock.calls[0];
  if (!call) throw new Error('Expected upstream request');
  expect(String(call[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/materials/products?page=2&limit=10&search=cement&status=active&category=building&merchantId=64e1a2b3c4d5e6f7a8b9c0d1',
  );
  expect(call[1]).toMatchObject({
    headers: { Authorization: 'Bearer session-token' },
    cache: 'no-store',
    redirect: 'error',
  });
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  const json = JSON.stringify(await response.json());
  expect(JSON.parse(json)).toEqual(body);
  expect(json).not.toContain('session-token');
});
it.each(['?page=-1', '?limit=1.2', '?merchantId=invalid'])(
  'rejects invalid filters %s',
  async (query) => {
    expect(
      (await handleGetMaterialProducts(request(query), 'token')).status,
    ).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  },
);
it.each([401, 403, 429, 500])(
  'normalizes upstream rejection %s without disclosing its body',
  async (status) => {
    upstream.mockResolvedValueOnce(
      Response.json({ message: 'private error' }, { status }),
    );
    const response = await handleGetMaterialProducts(request(), 'token');
    expect(response.status).toBe(status === 500 ? 502 : status);
    expect(await response.text()).not.toContain('private error');
  },
);
it('passes successful JSON through without a response schema', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'success', data: { products: [] } }),
  );
  const response = await handleGetMaterialProducts(request(), 'token');
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    message: 'success',
    data: { products: [] },
  });
});
it('accepts empty pages and missing optional display dates', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ ...body, data: { ...body.data, products: [] } }),
  );
  expect((await handleGetMaterialProducts(request(), 'token')).status).toBe(
    200,
  );
  upstream.mockResolvedValueOnce(
    Response.json({
      ...body,
      data: {
        ...body.data,
        products: [
          { _id: 'product-1', name: 'Sample product', status: 'active' },
        ],
      },
    }),
  );
  expect((await handleGetMaterialProducts(request(), 'token')).status).toBe(
    200,
  );
});
