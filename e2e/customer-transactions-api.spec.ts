import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
test('customer transactions requests filters, loads a matching skeleton and recovers from page errors', async ({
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
  await page.route('**/api/admin/customers/sample-live/details', (route) =>
    route.fulfill({ json: customerDetailFixture() }),
  );
  let fail = false;
  const calls: URL[] = [];
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    '**/api/admin/customers/sample-live/transactions?**',
    async (route) => {
      calls.push(new URL(route.request().url()));
      await gate;
      return route.fulfill({
        status: fail ? 503 : 200,
        json: { message: 'success', data: { unknown: true } },
      });
    },
  );
  await page.goto('/customers/sample-live/transactions?page=2');
  await expect(
    page.getByRole('status', {
      name: 'Loading customer transactions',
      exact: true,
    }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('columnheader', { name: 'Transaction ID', exact: true }),
  ).toBeVisible();
  const search = page.getByRole('textbox', {
    name: 'Search transaction count',
    exact: true,
  });
  const before = calls.length;
  await search.fill('invoice');
  expect(calls.length).toBe(before);
  await search.press('Enter');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('search') === 'invoice' &&
          url.searchParams.get('page') === '1',
      ),
    )
    .toBe(true);
  const toggle = page.getByRole('button', {
    name: 'Toggle status filter',
    exact: true,
  });
  await toggle.click();
  const status = page.getByRole('combobox', { name: 'Status', exact: true });
  await expect(status).toBeVisible();
  await status.selectOption('pending');
  await page
    .getByRole('combobox', { name: 'Transaction type', exact: true })
    .selectOption('CREDIT');
  const apply = page.getByRole('button', {
    name: 'Apply transaction filters',
    exact: true,
  });
  await expect(apply).toHaveText('Apply');
  await apply.click();
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('status') === 'pending' &&
          url.searchParams.get('type') === 'CREDIT',
      ),
    )
    .toBe(true);
  await toggle.click();
  await expect(status).not.toBeVisible();
  fail = true;
  await page.reload();
  await expect(
    page.getByRole('alert', { name: 'Page loading error' }),
  ).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Reload page', exact: true }).click();
  await expect(
    page.getByRole('columnheader', { name: 'Transaction ID', exact: true }),
  ).toBeVisible();
});

test('maps customer transaction fields and uses internal ID for details and PDF actions', async ({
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
  await page.route('**/api/admin/customers/sample-live/details', (route) =>
    route.fulfill({ json: customerDetailFixture() }),
  );
  const calls: URL[] = [];
  await page.route(
    '**/api/admin/customers/sample-live/transactions?**',
    (route) => {
      calls.push(new URL(route.request().url()));
      return route.fulfill({
        json: {
          message: 'success',
          data: {
            transactions: [
              {
                _id: 'sample-internal',
                reference: 'SAMPLE-REFERENCE',
                createdAt: '2026-11-26T13:41:13.440Z',
                type: 'DEBIT',
                direction: 'inflow',
                amount: 20000,
                currency: 'USD',
                paymentMethod: 'Card',
                status: 'completed',
              },
              {
                _id: 'sample-wallet',
                createdAt: '2026-11-25T13:41:13.440Z',
                type: 'DEBIT',
                direction: 'outflow',
                amount: 0,
                paymentMethod: 'Wallet',
                status: 'pending',
              },
            ],
            total: 19,
            page: Number(
              new URL(route.request().url()).searchParams.get('page') ?? 1,
            ),
            totalPages: 2,
          },
        },
      });
    },
  );
  let detailsCalls = 0;
  await page.route('**/api/admin/payments/sample-internal/details', (route) => {
    detailsCalls++;
    return route.fulfill({
      json: {
        message: 'success',
        data: {
          id: 'sample-internal',
          transactionId: 'SAMPLE-REFERENCE',
          date: '2026-11-26T13:41:13.440Z',
          direction: 'inflow',
          type: 'DEBIT',
          amount: 20000,
          currency: 'USD',
          paymentMethod: 'Card',
          status: 'completed',
          description: 'Sample transaction',
        },
      },
    });
  });
  await page.route('**/api/admin/payments/sample-internal/pdf', (route) =>
    route.fulfill({
      contentType: 'application/pdf',
      body: '%PDF-1.7\nSynthetic receipt\n%%EOF',
    }),
  );
  await page.goto('/customers/sample-live/transactions');
  const row = page.getByRole('row').filter({
    has: page.getByRole('cell', { name: 'SAMPLE-REFERENCE', exact: true }),
  });
  await expect(row).toContainText('inflow');
  await expect(row).toContainText('20,000');
  await expect(row).toContainText('completed');
  await expect(
    page.getByRole('cell', { name: 'sample-wallet', exact: true }),
  ).toBeVisible();
  const menu = page.getByLabel('Actions for transaction SAMPLE-REFERENCE', {
    exact: true,
  });
  await menu.click();
  await page.getByRole('button', { name: 'View', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Sample transaction');
  expect(detailsCalls).toBe(1);
  await page
    .getByRole('button', { name: 'Close payment dialog', exact: true })
    .click();
  await menu.click();
  const download = page.waitForEvent('download');
  await page
    .getByRole('button', { name: 'Download as PDF', exact: true })
    .click();
  expect((await download).suggestedFilename()).toBe(
    'transaction-sample-internal.pdf',
  );
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect
    .poll(() => calls.some((url) => url.searchParams.get('page') === '2'))
    .toBe(true);
});
