import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
vi.mock('server-only', () => ({}));
import { handleDownloadJobInvoice } from './downloadJobInvoiceHandler';
const upstream = vi.fn<typeof fetch>();
const request = () =>
  new NextRequest(
    'https://admin.example.invalid/api/admin/jobs/job/invoices/invoice/download?ignored=true',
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
it('does not dispatch anonymous downloads', async () => {
  expect(
    (await handleDownloadJobInvoice(request(), undefined, 'job', 'invoice'))
      .status,
  ).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});
it.each([
  ['..', 'invoice'],
  ['job', '../invoice'],
  ['job', 'other\\invoice'],
  ['job', ''],
])('rejects unsafe identifiers %s %s', async (jobId, invoiceId) => {
  expect(
    (await handleDownloadJobInvoice(request(), 'token', jobId, invoiceId))
      .status,
  ).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});
it('streams PDF bytes from only the documented path with private download headers', async () => {
  const pdf = '%PDF-1.4\n%%EOF';
  upstream.mockResolvedValueOnce(
    new Response(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Set-Cookie': 'upstream=private',
        'Content-Disposition': 'inline; filename=untrusted.pdf',
      },
    }),
  );
  const result = await handleDownloadJobInvoice(
    request(),
    'session-token',
    'sample job',
    'sample invoice',
  );
  expect(result.status).toBe(200);
  expect(await result.text()).toBe(pdf);
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/jobs/sample%20job/invoices/sample%20invoice/download',
  );
  expect(upstream.mock.calls[0]?.[1]).toMatchObject({
    headers: {
      Accept: 'application/pdf',
      Authorization: 'Bearer session-token',
    },
    cache: 'no-store',
    redirect: 'error',
  });
  expect(result.headers.get('content-disposition')).toBe(
    'attachment; filename="invoice-sample_invoice.pdf"',
  );
  expect(result.headers.get('cache-control')).toBe('private, no-store');
  expect(result.headers.get('content-type')).toBe('application/pdf');
  expect(result.headers.get('set-cookie')).toBeNull();
});
it('does not pass JSON errors through as PDF files', async () => {
  upstream.mockResolvedValueOnce(
    Response.json({ message: 'private backend detail' }),
  );
  const response = await handleDownloadJobInvoice(
    request(),
    'token',
    'job',
    'invoice',
  );
  expect(response.status).toBe(502);
  expect(await response.text()).not.toContain('private backend detail');
});
it.each([401, 403, 404])(
  'preserves access and missing-invoice failures %s',
  async (status) => {
    upstream.mockResolvedValueOnce(
      Response.json({ message: 'private' }, { status }),
    );
    const response = await handleDownloadJobInvoice(
      request(),
      'token',
      'job',
      'invoice',
    );
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({
      message: 'Unable to download this invoice.',
    });
  },
);

it('streams a receipt from only the supplied payment receipt endpoint', async () => {
  const { handleDownloadJobDocument } =
    await import('./downloadJobDocumentHandler');
  upstream.mockResolvedValueOnce(
    new Response('%PDF-1.4\n%%EOF', {
      headers: { 'Content-Type': 'application/pdf' },
    }),
  );
  const result = await handleDownloadJobDocument(
    request(),
    'session-token',
    'sample job',
    'sample payment',
    'receipt',
  );
  expect(result.status).toBe(200);
  expect(upstream.mock.calls[0]?.[0]).toBe(
    'https://backend.example.invalid/api/v1/admin/jobs/sample%20job/payments/sample%20payment/receipt',
  );
  expect(result.headers.get('content-disposition')).toBe(
    'attachment; filename="receipt-sample_payment.pdf"',
  );
  expect(await result.text()).toBe('%PDF-1.4\n%%EOF');
});
it('requires authentication and valid receipt identifiers before dispatch', async () => {
  const { handleDownloadJobDocument } =
    await import('./downloadJobDocumentHandler');
  expect(
    (
      await handleDownloadJobDocument(
        request(),
        undefined,
        'job',
        'payment',
        'receipt',
      )
    ).status,
  ).toBe(401);
  expect(
    (
      await handleDownloadJobDocument(
        request(),
        'token',
        'job',
        '../payment',
        'receipt',
      )
    ).status,
  ).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});
