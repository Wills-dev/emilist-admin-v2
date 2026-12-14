import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleProductModeration } from './productModerationHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const request = (body: unknown = {}) =>
  new NextRequest(
    'https://admin.example.invalid/api/admin/materials/products/product-id/list',
    {
      method: 'POST',
      headers: {
        origin: 'https://admin.example.invalid',
        'content-type': 'application/json',
      },
      body: JSON.stringify(body),
    },
  );
it.each([
  ['list', {}, {}],
  ['delist', {}, {}],
  [
    'delist',
    { reason: '  Needs correction  ', extra: 'ignored' },
    { reason: 'Needs correction' },
  ],
] as const)(
  'forwards %s with confirmed payload only',
  async (action, body, expected) => {
    vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
    const upstream = vi
      .fn()
      .mockResolvedValue(Response.json({ data: { unconfirmed: true } }));
    vi.stubGlobal('fetch', upstream);
    expect(
      (
        await handleProductModeration(
          request(body),
          'token',
          'product-id',
          action,
        )
      ).status,
    ).toBe(204);
    expect(upstream).toHaveBeenCalledTimes(1);
    expect(upstream.mock.calls[0]?.[0]).toBe(
      `https://backend.example.invalid/api/v1/admin/materials/products/product-id/${action}`,
    );
    expect(upstream.mock.calls[0]?.[1]).toMatchObject({
      method: 'POST',
      body: JSON.stringify(expected),
      headers: { Authorization: 'Bearer token' },
    });
  },
);
it('requires authentication, same-origin JSON and safe IDs', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect(
    (await handleProductModeration(request(), undefined, 'id', 'list')).status,
  ).toBe(401);
  expect(
    (await handleProductModeration(request(), 'token', '../other', 'list'))
      .status,
  ).toBe(400);
  const cross = request();
  cross.headers.set('origin', 'https://other.invalid');
  expect(
    (await handleProductModeration(cross, 'token', 'id', 'delist')).status,
  ).toBe(403);
  expect(upstream).not.toHaveBeenCalled();
});
