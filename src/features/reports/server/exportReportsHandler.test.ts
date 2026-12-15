import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleExportReports } from './exportReportsHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const payload = {
  report: 'job_success',
  startDate: '2026-10-01',
  endDate: '2026-10-31',
  format: 'pdf',
};
const request = (
  body: unknown = payload,
  origin = 'https://admin.example.invalid',
) =>
  new NextRequest('https://admin.example.invalid/api/admin/reports/export', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
it.each([
  ['pdf', 'application/pdf', '%PDF-1.7'],
  ['csv', 'text/csv', 'status,total\ncompleted,2'],
  ['md', 'text/markdown', '# Job success'],
] as const)(
  'forwards %s export and returns an attachment',
  async (format, type, file) => {
    vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
    const upstream = vi
      .fn()
      .mockResolvedValue(
        new Response(file, { headers: { 'content-type': type } }),
      );
    vi.stubGlobal('fetch', upstream);
    const response = await handleExportReports(
      request({ ...payload, format }),
      'token',
    );
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(file);
    expect(response.headers.get('content-disposition')).toContain(
      `job_success-2026-10-01-2026-10-31.${format}`,
    );
    expect(upstream.mock.calls[0]?.[0]).toBe(
      'https://backend.example.invalid/api/v1/admin/reports/export',
    );
    expect(upstream.mock.calls[0]?.[1]).toMatchObject({
      method: 'POST',
      headers: { Authorization: 'Bearer token' },
      body: JSON.stringify({ ...payload, format }),
    });
  },
);
it('requires session, same-origin and valid supplied export contract', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect((await handleExportReports(request())).status).toBe(401);
  expect(
    (
      await handleExportReports(
        request(payload, 'https://other.invalid'),
        'token',
      )
    ).status,
  ).toBe(403);
  for (const body of [
    { ...payload, report: 'unknown' },
    { ...payload, endDate: '2026-09-01' },
    { ...payload, format: 'html' },
  ])
    expect((await handleExportReports(request(body), 'token')).status).toBe(
      400,
    );
  expect(upstream).not.toHaveBeenCalled();
});
it('does not download a successful JSON error response as a file', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(Response.json({ message: 'private detail' })),
  );
  const response = await handleExportReports(request(), 'token');
  expect(response.status).toBe(502);
  expect(await response.text()).not.toContain('private detail');
});

it.each([
  'platform_churn',
  'user_acquisition',
  'daily_active_users',
  'material_sales',
  'subscription_performance',
])('accepts the supplied %s report key', async (report) => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const upstream = vi
    .fn()
    .mockResolvedValue(
      new Response('report,value', { headers: { 'content-type': 'text/csv' } }),
    );
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleExportReports(
        request({ ...payload, report, format: 'csv' }),
        'token',
      )
    ).status,
  ).toBe(200);
  expect(JSON.parse(upstream.mock.calls[0]?.[1].body)).toMatchObject({
    report,
    format: 'csv',
  });
});
