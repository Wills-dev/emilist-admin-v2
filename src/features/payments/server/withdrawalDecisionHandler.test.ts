import { it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleWithdrawalDecision } from './withdrawalDecisionHandler';
import { handleGetPaymentDetails } from './getPaymentDetailsHandler';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const request = (reason = 'Verified') =>
  new NextRequest(
    'https://admin.example.invalid/api/admin/payments/withdrawals/internal-id/approve',
    {
      method: 'POST',
      headers: {
        origin: 'https://admin.example.invalid',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ reason }),
    },
  );
it.each(['approve', 'decline'] as const)(
  'uses the supplied internal id and reason for %s',
  async (action) => {
    vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetcher);
    expect(
      (
        await handleWithdrawalDecision(
          request('  Verified  '),
          'token',
          'internal-id',
          action,
        )
      ).status,
    ).toBe(204);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0]?.[0]).toBe(
      `https://backend.example.invalid/api/v1/admin/payments/withdrawals/internal-id/${action}`,
    );
    expect(fetcher.mock.calls[0]?.[1]).toMatchObject({
      method: 'POST',
      body: JSON.stringify({ reason: 'Verified' }),
    });
  },
);
it('requires authentication and a reason before dispatch', async () => {
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  expect(
    (await handleWithdrawalDecision(request(), undefined, 'id', 'approve'))
      .status,
  ).toBe(401);
  expect(
    (await handleWithdrawalDecision(request(' '), 'token', 'id', 'decline'))
      .status,
  ).toBe(400);
  expect(fetcher).not.toHaveBeenCalled();
});
it('details forwards unknown successful JSON using the internal id', async () => {
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const body = { data: { unknown: true } };
  const fetcher = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', fetcher);
  const response = await handleGetPaymentDetails(
    new NextRequest(
      'https://admin.example.invalid/api/admin/payments/internal-id/details',
    ),
    'token',
    'internal-id',
  );
  expect(await response.json()).toEqual(body);
  expect(String(fetcher.mock.calls[0]?.[0])).toBe(
    'https://backend.example.invalid/api/v1/admin/payments/internal-id/details',
  );
});

it('streams authenticated PDF with safe headers using internal id', async () => {
  const { handlePaymentPdf } = await import('./paymentPdfHandler');
  vi.stubEnv('EMILIST_API_URL', 'https://backend.example.invalid/api/v1');
  const fetcher = vi.fn().mockResolvedValue(
    new Response('%PDF-1.4\nreceipt', {
      headers: { 'content-type': 'application/pdf' },
    }),
  );
  vi.stubGlobal('fetch', fetcher);
  const response = await handlePaymentPdf(
    new NextRequest(
      'https://admin.example.invalid/api/admin/payments/internal-id/pdf',
    ),
    'token',
    'internal-id',
  );
  expect(fetcher.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/payments/internal-id/pdf',
  );
  expect(response.headers.get('content-type')).toBe('application/pdf');
  expect(response.headers.get('content-disposition')).toContain(
    'transaction-internal-id.pdf',
  );
  expect(await response.text()).toContain('%PDF-');
});
