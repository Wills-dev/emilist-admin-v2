import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetMaterialSummary } from './getMaterialSummaryHandler';

const upstream = vi.fn<typeof fetch>();
const request = (query = '') =>
  new NextRequest(
    `https://admin.example.invalid/api/admin/materials/summary${query}`,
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
it('rejects anonymous access before dispatch', async () => {
  expect((await handleGetMaterialSummary(request())).status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});
it.each([
  '?startDate=2026-11-01',
  '?range=invalid',
  '?startDate=2026-11-10&endDate=2026-11-01',
  '?startDate=2026-02-30&endDate=2026-03-01',
])('rejects invalid summary filters %s before dispatch', async (query) => {
  expect((await handleGetMaterialSummary(request(query), 'token')).status).toBe(
    400,
  );
  expect(upstream).not.toHaveBeenCalled();
});
it.each([
  ['', 'range=30d'],
  ['?range=7d', 'range=7d'],
  ['?range=90d', 'range=90d'],
  ['?range=12m', 'range=12m'],
  [
    '?range=7d&startDate=2026-11-01&endDate=2026-11-30&search=ignored',
    'startDate=2026-11-01&endDate=2026-11-30',
  ],
])(
  'forwards the documented filters and preserves unknown response JSON %s',
  async (query, expected) => {
    const body = { message: 'success', data: { unconfirmed: { count: 0 } } };
    upstream.mockResolvedValueOnce(Response.json(body));
    const response = await handleGetMaterialSummary(request(query), 'token');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(body);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    const call = upstream.mock.calls[0];
    expect(String(call?.[0])).toBe(
      `https://backend.example.invalid/api/v1/admin/materials/summary?${expected}`,
    );
    expect(call?.[1]).toMatchObject({
      headers: { Accept: 'application/json', Authorization: 'Bearer token' },
      cache: 'no-store',
      redirect: 'error',
    });
    expect(call?.[1]?.signal?.aborted).toBe(false);
  },
);
it('does not expose backend errors or tokens', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'private backend detail' }, { status: 403 }),
  );
  const response = await handleGetMaterialSummary(request(), 'token');
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({
    message: 'Unable to load material summary.',
  });
});
