import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { jobPaymentsFixture } from '../src/features/jobs/test/jobPaymentsFixture';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('maps payment rows and downloads the selected receipt PDF with retry', async ({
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
  await page.route('**/api/admin/jobs/sample-job/payments', (route) =>
    route.fulfill({ json: jobPaymentsFixture() }),
  );
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let fail = false;
  let calls = 0;
  const pdf = '%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF';
  await page.route(
    '**/api/admin/jobs/sample-job/payments/payment-one/receipt',
    async (route) => {
      calls++;
      await pending;
      return fail
        ? route.fulfill({ status: 403, json: { message: 'Forbidden' } })
        : route.fulfill({ contentType: 'application/pdf', body: pdf });
    },
  );
  await page.goto('/jobs/sample-job/payments');
  const table = page.getByRole('table', { name: 'Job payments', exact: true });
  await expect(table.locator('tbody tr')).toHaveCount(2);
  await expect(
    table.getByRole('link', { name: 'Sample Recipient' }).first(),
  ).toHaveAttribute('href', '/customers/sample-recipient');
  await expect(table.locator('tbody tr').nth(1)).toContainText('—');
  const button = page.getByRole('button', {
    name: 'Download receipt for SAMPLE-REF',
    exact: true,
  });
  const downloadEvent = page.waitForEvent('download');
  await button.click();
  await expect(
    page.getByRole('button', {
      name: 'Downloading receipt for SAMPLE-REF',
      exact: true,
    }),
  ).toBeDisabled();
  await expect.poll(() => calls).toBe(1);
  release();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('receipt-payment-one.pdf');
  const path = await download.path();
  if (!path) throw new Error('Expected a downloaded receipt');
  expect(await readFile(path, 'utf8')).toBe(pdf);
  await expect(button).toBeEnabled();
  fail = true;
  await button.click();
  await expect(
    page.getByText('You do not have permission to download this receipt.'),
  ).toBeVisible();
  await expect(button).toBeEnabled();
  expect(calls).toBe(2);
  fail = false;
  const retryDownload = page.waitForEvent('download');
  await button.click();
  expect((await retryDownload).suggestedFilename()).toBe(
    'receipt-payment-one.pdf',
  );
});
