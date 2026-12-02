import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetJobs } from './getJobsHandler';

const upstream = vi.fn<typeof fetch>();
const response = {
  message: 'success',
  data: {
    jobs: [
      {
        _id: 'job-1',
        name: 'Example Jobs',
        status: 'active',
        createdAt: '2026-11-20T10:30:00.000Z',
        updatedAt: '2026-11-20T10:30:00.000Z',
        privateField: 'removed',
      },
    ],
    pagination: {
      currentPage: 2,
      pageSize: 10,
      totalRecords: 11,
      totalPages: 2,
      hasNextPage: false,
      hasPreviousPage: true,
    },
  },
};
function request(query = '') {
  return new NextRequest(
    `https://admin.example.invalid/api/admin/jobs${query}`,
  );
}
beforeEach(() => {
  upstream.mockReset();
  vi.stubGlobal('fetch', upstream);
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('rejects anonymous reads without reaching the backend', async () => {
  expect((await handleGetJobs(request())).status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});
it('forwards only documented filters and server bearer credentials, preserves backend JSON', async () => {
  upstream.mockResolvedValueOnce(Response.json(response));
  const result = await handleGetJobs(
    request('?page=2&limit=10&search=roof&status=active&token=untrusted'),
    'private-token',
  );
  expect(result.status).toBe(200);
  const call = upstream.mock.calls[0];
  expect(call).toBeDefined();
  if (!call) throw new Error('Expected upstream request');
  const [url, init] = call;
  expect(String(url)).toBe(
    'https://backend.example.invalid/api/v1/admin/jobs?page=2&limit=10&search=roof&status=active',
  );
  expect(init).toMatchObject({
    headers: { Authorization: 'Bearer private-token' },
    cache: 'no-store',
    redirect: 'error',
  });
  expect(result.headers.get('cache-control')).toBe('private, no-store');
  const json = JSON.stringify(await result.json());
  expect(JSON.parse(json)).toEqual(response);
  expect(json).not.toContain('private-token');
});
it.each([401, 403])(
  'preserves backend authorization rejection %s without exposing errors',
  async (status) => {
    upstream.mockResolvedValueOnce(
      Response.json({ message: 'private backend details' }, { status }),
    );
    const result = await handleGetJobs(request(), 'token');
    expect(result.status).toBe(status);
    expect(await result.text()).not.toContain('private backend details');
  },
);
it('rejects malformed filters before dispatch', async () => {
  expect((await handleGetJobs(request('?page=-1'), 'token')).status).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});
it('passes successful JSON through without a response schema', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'success', data: { jobs: [] } }),
  );
  const result = await handleGetJobs(request(), 'token');
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual({
    message: 'success',
    data: { jobs: [] },
  });
});
