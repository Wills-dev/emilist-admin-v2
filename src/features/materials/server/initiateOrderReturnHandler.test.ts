import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleInitiateOrderReturn } from './initiateOrderReturnHandler';
const upstream = vi.fn<typeof fetch>();
function request(
  body: unknown = { reason: 'Sample return reason' },
  origin = 'https://admin.example.invalid',
) {
  return new NextRequest(
    'https://admin.example.invalid/api/admin/materials/orders/sample-order/returns',
    {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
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
it('requires authentication before dispatch', async () => {
  expect(
    (await handleInitiateOrderReturn(request(), undefined, 'sample-order'))
      .status,
  ).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});
it('blocks cross-origin requests before dispatch', async () => {
  expect(
    (
      await handleInitiateOrderReturn(
        request(undefined, 'https://other.example.invalid'),
        'token',
        'sample-order',
      )
    ).status,
  ).toBe(403);
  expect(upstream).not.toHaveBeenCalled();
});
it.each(['', '.', '..', 'other/order'])(
  'rejects unsafe order IDs %s',
  async (id) => {
    expect(
      (await handleInitiateOrderReturn(request(), 'token', id)).status,
    ).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  },
);
it.each([{ reason: ' ' }, { reason: 'x'.repeat(1001) }, {}])(
  'validates the required reason before dispatch',
  async (body) => {
    expect(
      (await handleInitiateOrderReturn(request(body), 'token', 'sample-order'))
        .status,
    ).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  },
);
it('bounds request size before reaching the backend', async () => {
  expect(
    (
      await handleInitiateOrderReturn(
        request({ reason: 'x'.repeat(9000) }),
        'token',
        'sample-order',
      )
    ).status,
  ).toBe(413);
  expect(upstream).not.toHaveBeenCalled();
});
it('posts only the trimmed reason and acknowledges success without inventing refunds', async () => {
  upstream.mockResolvedValueOnce(Response.json({ unconfirmedResult: true }));
  const response = await handleInitiateOrderReturn(
    request({
      reason: '  Sample return reason  ',
      refund: 5000,
      productId: 'ignored',
    }),
    'session-token',
    'sample order',
  );
  expect(response.status).toBe(204);
  expect(await response.text()).toBe('');
  expect(upstream).toHaveBeenCalledTimes(1);
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/materials/orders/sample%20order/returns',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    method: 'POST',
    body: JSON.stringify({ reason: 'Sample return reason' }),
    headers: {
      Authorization: 'Bearer session-token',
      'Content-Type': 'application/json',
    },
    redirect: 'error',
    cache: 'no-store',
  });
  expect(response.headers.get('cache-control')).toBe('private, no-store');
});
it.each([401, 403, 409, 422])(
  'preserves actionable HTTP failure %s without forwarding private details or retrying',
  async (status) => {
    upstream.mockResolvedValueOnce(
      Response.json({ message: 'private backend detail' }, { status }),
    );
    const response = await handleInitiateOrderReturn(
      request(),
      'token',
      'sample-order',
    );
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({
      message: 'Unable to submit this return.',
    });
    expect(upstream).toHaveBeenCalledTimes(1);
  },
);
