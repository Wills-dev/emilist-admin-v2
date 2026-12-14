import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleGetReports } from './getReportsHandler';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it('requests reports through the shared backend base with only documented dates and passes unknown success JSON', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { message: 'success', data: { unknown: true } };
  const upstream = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', upstream);
  const response = await handleGetReports(
    new NextRequest(
      'https://admin.example.invalid/api/admin/reports?startDate=2026-12-01&endDate=2026-12-14&range=ignored',
    ),
    'token',
  );
  expect(await response.json()).toEqual(body);
  expect(upstream.mock.calls[0]?.[0].toString()).toBe(
    'https://backend.example.invalid/api/v1/admin/reports?startDate=2026-12-01&endDate=2026-12-14',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    headers: { Authorization: 'Bearer token' },
    cache: 'no-store',
  });
});
it('requires a session and rejects incomplete, invalid or reversed dates before dispatch', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleGetReports(
        new NextRequest('https://admin.example.invalid/api/admin/reports'),
      )
    ).status,
  ).toBe(401);
  for (const query of [
    'startDate=invalid',
    'startDate=2026-12-01',
    'startDate=2026-12-14&endDate=2026-12-01',
  ])
    expect(
      (
        await handleGetReports(
          new NextRequest(
            `https://admin.example.invalid/api/admin/reports?${query}`,
          ),
          'token',
        )
      ).status,
    ).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});
it('normalizes errors without disclosing backend details', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ message: 'private backend detail' }, { status: 500 }),
      ),
  );
  const response = await handleGetReports(
    new NextRequest('https://admin.example.invalid/api/admin/reports'),
    'token',
  );
  expect(response.status).toBe(502);
  expect(await response.text()).not.toContain('private backend detail');
});
