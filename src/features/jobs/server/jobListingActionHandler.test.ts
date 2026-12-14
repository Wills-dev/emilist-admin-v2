import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleJobListingAction } from './jobListingActionHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
function request(body: unknown, origin = 'https://admin.example.invalid') {
  return new NextRequest(
    'https://admin.example.invalid/api/admin/jobs/job-id/actions',
    {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    },
  );
}
it.each([
  [
    { action: 'approve_listing', reason: 'must not forward' },
    { action: 'approve_listing' },
  ],
  [
    { action: 'remove_listing', reason: ' Needs correction ' },
    { action: 'remove_listing', reason: 'Needs correction' },
  ],
])(
  'forwards the supplied action contract with safe success handling',
  async (body, expected) => {
    vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
    const upstream = vi
      .fn()
      .mockResolvedValue(Response.json({ unknown: true }));
    vi.stubGlobal('fetch', upstream);
    expect(
      (await handleJobListingAction(request(body), 'token', 'job-id')).status,
    ).toBe(204);
    expect(upstream.mock.calls[0]?.[0]).toBe(
      'https://backend.example.invalid/api/v1/admin/jobs/job-id/actions',
    );
    expect(upstream.mock.calls[0]?.[1]).toMatchObject({
      method: 'POST',
      headers: { Authorization: 'Bearer token' },
      body: JSON.stringify(expected),
      cache: 'no-store',
    });
  },
);
it('rejects absent authentication, cross-origin requests and invalid action reasons before dispatch', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleJobListingAction(
        request({ action: 'approve_listing' }),
        undefined,
        'job',
      )
    ).status,
  ).toBe(401);
  expect(
    (
      await handleJobListingAction(
        request({ action: 'approve_listing' }),
        'token',
        '../job',
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await handleJobListingAction(
        request({ action: 'approve_listing' }, 'https://other.invalid'),
        'token',
        'job',
      )
    ).status,
  ).toBe(403);
  for (const body of [
    { action: 'remove_listing' },
    { action: 'remove_listing', reason: '  ' },
    { action: 'remove_listing', reason: 'x'.repeat(1001) },
    { action: 'cancel' },
  ])
    expect(
      (await handleJobListingAction(request(body), 'token', 'job')).status,
    ).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});
it('preserves backend state-conflict status and hides backend details', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ message: 'private upstream detail' }, { status: 409 }),
      ),
  );
  const response = await handleJobListingAction(
    request({ action: 'approve_listing' }),
    'token',
    'job',
  );
  expect(response.status).toBe(409);
  expect(await response.text()).not.toContain('private upstream detail');
});
