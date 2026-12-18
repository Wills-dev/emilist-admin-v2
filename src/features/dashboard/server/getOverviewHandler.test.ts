import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetOverview } from './getOverviewHandler';
const upstream = vi.fn<typeof fetch>();
const request = (query = '') =>
  new NextRequest(`https://admin.example.invalid/api/admin/overview${query}`);
beforeEach(() => {
  upstream.mockReset();
  vi.stubGlobal('fetch', upstream);
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it('requires a valid session before requesting overview', async () => {
  for (const token of [undefined, '', 'bad token'])
    expect((await handleGetOverview(request(), token)).status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});
it('uses the existing base URL without invented filters and passes unknown response shapes through', async () => {
  const body = { message: 'success', data: { unconfirmed: { value: 7 } } };
  upstream.mockResolvedValue(Response.json(body));
  const result = await handleGetOverview(request(), 'synthetic-token');
  expect(await result.json()).toEqual(body);
  expect(result.headers.get('cache-control')).toBe('private, no-store');
  expect(upstream.mock.calls[0]?.[0].toString()).toBe(
    'https://backend.example.invalid/api/v1/admin/overview',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    headers: { Authorization: 'Bearer synthetic-token' },
    redirect: 'error',
    cache: 'no-store',
  });
});
it('normalizes permission and upstream errors without exposing backend details', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'private' }, { status: 403 }),
  );
  const denied = await handleGetOverview(request(), 'synthetic-token');
  expect(denied.status).toBe(403);
  expect(await denied.text()).not.toContain('private');
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'private' }, { status: 500 }),
  );
  expect((await handleGetOverview(request(), 'synthetic-token')).status).toBe(
    502,
  );
});
it('handles unreadable responses and unavailable configuration safely', async () => {
  upstream.mockResolvedValueOnce(new Response('invalid json'));
  expect((await handleGetOverview(request(), 'synthetic-token')).status).toBe(
    502,
  );
  vi.stubEnv('EMILIST_API_URL', 'invalid');
  expect((await handleGetOverview(request(), 'synthetic-token')).status).toBe(
    503,
  );
});

it('forwards only the documented range and rejects oversized filters', async () => {
  upstream.mockResolvedValue(Response.json({ data: {} }));
  expect(
    (await handleGetOverview(request('?range=7d&currency=ignored'), 'token'))
      .status,
  ).toBe(200);
  expect(upstream.mock.calls[0]?.[0].toString()).toBe(
    'https://backend.example.invalid/api/v1/admin/overview?range=7d',
  );
  expect(
    (await handleGetOverview(request(`?range=${'a'.repeat(101)}`), 'token'))
      .status,
  ).toBe(400);
});
