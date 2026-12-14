import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleCustomerAccountAction } from './customerAccountActionHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const request = (body: unknown, origin = 'https://admin.example.invalid') =>
  new NextRequest(
    'https://admin.example.invalid/api/admin/customers/sample/suspensions',
    {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    },
  );
it.each([
  [
    'suspensions',
    {
      type: 'temporary',
      reason: 'Policy Violation',
      context: ' Supporting context ',
    },
    {
      type: 'temporary',
      reason: 'Policy Violation',
      context: 'Supporting context',
    },
  ],
  [
    'suspensions',
    {
      type: 'temporary',
      reason: 'Policy Violation',
      context: 'Context',
      expiresAt: '2027-01-01T00:00:00.000Z',
    },
    {
      type: 'temporary',
      reason: 'Policy Violation',
      context: 'Context',
      expiresAt: '2027-01-01T00:00:00.000Z',
    },
  ],
  [
    'reactivate',
    { reason: ' Review complete ' },
    { reason: 'Review complete' },
  ],
] as const)(
  'forwards %s with confirmed payload and optional expiry',
  async (action, body, expected) => {
    vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
    const upstream = vi
      .fn()
      .mockResolvedValue(Response.json({ unknown: true }));
    vi.stubGlobal('fetch', upstream);
    expect(
      (
        await handleCustomerAccountAction(
          request(body),
          'token',
          'sample',
          action,
        )
      ).status,
    ).toBe(204);
    expect(upstream.mock.calls[0]?.[0]).toBe(
      `https://backend.example.invalid/api/v1/admin/customers/sample/${action}`,
    );
    expect(upstream.mock.calls[0]?.[1]).toMatchObject({
      method: 'POST',
      headers: { Authorization: 'Bearer token' },
      body: JSON.stringify(expected),
      cache: 'no-store',
    });
  },
);
it('rejects unauthenticated and cross-origin mutations, invalid payloads and unsafe IDs', async () => {
  const upstream = vi.fn();
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleCustomerAccountAction(
        request({}),
        undefined,
        'sample',
        'reactivate',
      )
    ).status,
  ).toBe(401);
  expect(
    (
      await handleCustomerAccountAction(
        request({}),
        'token',
        '../sample',
        'reactivate',
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await handleCustomerAccountAction(
        request({}, 'https://other.invalid'),
        'token',
        'sample',
        'reactivate',
      )
    ).status,
  ).toBe(403);
  expect(
    (
      await handleCustomerAccountAction(
        request({ reason: '  ' }),
        'token',
        'sample',
        'reactivate',
      )
    ).status,
  ).toBe(400);
  for (const body of [
    { type: 'temporary', reason: '', context: 'Context' },
    {
      type: 'temporary',
      reason: 'Policy Violation',
      context: 'Context',
      expiresAt: 'invalid',
    },
    { type: 'temporary', reason: 'Policy Violation', context: '' },
  ])
    expect(
      (
        await handleCustomerAccountAction(
          request(body),
          'token',
          'sample',
          'suspensions',
        )
      ).status,
    ).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});
it('preserves backend conflicts without exposing backend text', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ message: 'private detail' }, { status: 409 }),
      ),
  );
  const response = await handleCustomerAccountAction(
    request({ reason: 'Review complete' }),
    'token',
    'sample',
    'reactivate',
  );
  expect(response.status).toBe(409);
  expect(await response.text()).not.toContain('private detail');
});
it('requests password reset without inventing an upstream body and rejects payload fields', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const upstream = vi
    .fn()
    .mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleCustomerAccountAction(
        request({}),
        'token',
        'sample',
        'password-reset',
      )
    ).status,
  ).toBe(204);
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/sample/password-reset',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    method: 'POST',
    headers: { Authorization: 'Bearer token' },
  });
  expect(upstream.mock.calls[0]?.[1]).not.toHaveProperty('body');
  expect(
    (
      await handleCustomerAccountAction(
        request({ email: 'untrusted@example.invalid' }),
        'token',
        'sample',
        'password-reset',
      )
    ).status,
  ).toBe(400);
  expect(upstream).toHaveBeenCalledTimes(1);
});
it('sends only the selected customer subject and message and rejects blank content', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const upstream = vi.fn().mockResolvedValue(Response.json({ unknown: true }));
  vi.stubGlobal('fetch', upstream);
  expect(
    (
      await handleCustomerAccountAction(
        request({
          subject: ' Account update ',
          message: ' Review your account. ',
          email: 'ignored@example.invalid',
        }),
        'token',
        'sample',
        'messages',
      )
    ).status,
  ).toBe(204);
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/customers/sample/messages',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    method: 'POST',
    body: JSON.stringify({
      subject: 'Account update',
      message: 'Review your account.',
    }),
    headers: { Authorization: 'Bearer token' },
  });
  for (const body of [
    { subject: ' ', message: 'text' },
    { subject: 'Subject', message: ' ' },
    { subject: 'x'.repeat(201), message: 'text' },
  ])
    expect(
      (
        await handleCustomerAccountAction(
          request(body),
          'token',
          'sample',
          'messages',
        )
      ).status,
    ).toBe(400);
  expect(upstream).toHaveBeenCalledTimes(1);
});
