import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { paymentsFixture } from '../src/features/payments/test/paymentsFixture';
test('original receipt status design uses fetched details and downloads PDF by internal id', async ({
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
  await page.route('**/api/admin/payments/summary?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  await page.route('**/api/admin/payments?**', (route) =>
    route.fulfill({ json: paymentsFixture() }),
  );
  await page.route('**/api/admin/payments/sample-1-1/details', (route) =>
    route.fulfill({
      json: {
        data: {
          ...paymentsFixture().data.transactions[0],
          amount: 250,
          status: 'failed',
          description: 'Fetched detail description',
        },
      },
    }),
  );
  await page.route('**/api/admin/payments/sample-1-1/pdf', (route) =>
    route.fulfill({
      contentType: 'application/pdf',
      body: '%PDF-1.4\nmock receipt',
    }),
  );
  await page.goto('/payments');
  await page
    .getByLabel('Actions for transaction PS-SAMPLE-1-1', { exact: true })
    .click();
  await page.getByRole('button', { name: 'View', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByText('Fetched detail description', { exact: true }),
  ).toBeVisible();
  await expect(dialog.getByText('Failed', { exact: true })).toHaveCount(2);
  await expect(dialog.getByText('₦250.00', { exact: true })).toBeVisible();
  const download = page.waitForEvent('download');
  await dialog
    .getByRole('button', { name: 'Download PDF', exact: true })
    .click();
  expect((await download).suggestedFilename()).toBe(
    'transaction-sample-1-1.pdf',
  );
});
