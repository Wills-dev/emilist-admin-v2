import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('downloads the selected PDF once and recovers from download failure', async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: 'emilist_admin_token',
      value: 'synthetic-session',
      url: 'http://127.0.0.1:4317',
      httpOnly: true,
    },
  ]);
  await page.route('**/api/admin-auth/current-user', (route) =>
    route.fulfill({ json: ADMIN_MFA_RESPONSE_FIXTURE }),
  );
  await page.route('**/api/admin/jobs/sample-job/invoices', (route) =>
    route.fulfill({
      json: {
        data: {
          invoices: [
            {
              id: 'sample-invoice',
              title: 'Invoice 1',
              number: 'sample-number',
              subtotal: 20000,
              currency: 'NGN',
              status: 'paid',
            },
          ],
          log: { total: 1 },
          totalPayable: 20000,
        },
      },
    }),
  );
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let calls = 0;
  let fail = false;
  let invalidPdf = false;
  const pdf = '%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF';
  await page.route(
    '**/api/admin/jobs/sample-job/invoices/sample-invoice/download',
    async (route) => {
      calls++;
      await pending;
      return fail
        ? route.fulfill({ status: 403, json: { message: 'Forbidden' } })
        : route.fulfill({
            contentType: 'application/pdf',
            body: invalidPdf ? 'not a PDF' : pdf,
          });
    },
  );
  await page.goto('/jobs/sample-job/invoices');
  const button = page.getByRole('button', {
    name: 'Download Invoice',
    exact: true,
  });
  const downloadEvent = page.waitForEvent('download');
  await button.click();
  await expect(
    page.getByRole('button', { name: 'Downloading…', exact: true }),
  ).toBeDisabled();
  expect(calls).toBe(1);
  release();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('invoice-sample-invoice.pdf');
  const path = await download.path();
  if (!path) throw new Error('Expected a downloaded file');
  expect(await readFile(path, 'utf8')).toBe(pdf);
  await expect(button).toBeEnabled();
  fail = true;
  await button.click();
  await expect(
    page.getByText('You do not have permission to download this invoice.'),
  ).toBeVisible();
  await expect(button).toBeEnabled();
  expect(calls).toBe(2);
  fail = false;
  invalidPdf = true;
  await button.click();
  await expect(
    page.getByText('Unable to download this invoice. Please try again.'),
  ).toBeVisible();
  await expect(button).toBeEnabled();
  invalidPdf = false;
  const retryDownload = page.waitForEvent('download');
  await button.click();
  expect((await retryDownload).suggestedFilename()).toBe(
    'invoice-sample-invoice.pdf',
  );
});
