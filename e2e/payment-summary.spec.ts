import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('payment summary loads, filters supported currencies, and retries safely', async ({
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
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: URL[] = [];
  let fail = false;
  await page.route('**/api/admin/payments/summary?**', async (route) => {
    calls.push(new URL(route.request().url()));
    await gate;
    return route.fulfill({
      status: fail ? 503 : 200,
      json: { message: 'success', data: { unconfirmed: true } },
    });
  });
  await page.route('**/api/admin/payments?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  await page.goto('/payments');
  await expect(
    page.getByRole('status', { name: 'Loading payment summary' }),
  ).toBeVisible();
  release();
  const summary = page.getByRole('region', { name: 'Payment summary' });
  await expect(
    summary.getByRole('status', { name: 'Loading payment summary' }),
  ).toHaveCount(0);
  await expect(summary.getByText('—', { exact: true })).toHaveCount(5);
  for (const currency of ['GBP', 'USD', 'EUR', 'NGN']) {
    await page
      .getByRole('combobox', { name: 'Payment summary currency', exact: true })
      .selectOption(currency);
    await expect
      .poll(() =>
        calls.some((url) => url.searchParams.get('currency') === currency),
      )
      .toBe(true);
  }
  await page
    .getByRole('combobox', { name: 'Payment summary period', exact: true })
    .selectOption('7d');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('range') === '7d' &&
          url.searchParams.get('currency') === 'NGN',
      ),
    )
    .toBe(true);
  await page
    .getByRole('combobox', { name: 'Payment summary period', exact: true })
    .selectOption('all');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          !url.searchParams.has('range') &&
          url.searchParams.get('currency') === 'NGN',
      ),
    )
    .toBe(true);
  await expect(page).not.toHaveURL(/[?&]range=/);
  await page.reload();
  await expect(
    page.getByRole('combobox', { name: 'Payment summary period', exact: true }),
  ).toHaveValue('all');
  fail = true;
  await page.reload();
  await expect(
    page.getByText('Unable to load payment summary.', { exact: true }),
  ).toBeVisible();
  fail = false;
  await page
    .getByRole('button', { name: 'Retry summary', exact: true })
    .click();
  await expect(
    page.getByText('Unable to load payment summary.', { exact: true }),
  ).toHaveCount(0);
});

test('summary cards render response totals and selected currency', async ({
  page,
  context,
}) => {
  const { paymentSummaryFixture } =
    await import('../src/features/payments/test/paymentSummaryFixture');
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
    route.fulfill({
      json: paymentSummaryFixture(
        new URL(route.request().url()).searchParams.get('currency') ?? 'NGN',
      ),
    }),
  );
  await page.route('**/api/admin/payments?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  await page.goto('/payments');
  const summary = page.getByRole('region', {
    name: 'Payment summary',
    exact: true,
  });
  await expect(
    summary.getByRole('region', { name: 'Total Escrow Balance', exact: true }),
  ).toContainText('₦1,200.5');
  await expect(
    summary.getByText('8 active records', { exact: true }),
  ).toBeVisible();
  await expect(summary.getByText('-2.91%', { exact: true })).toBeVisible();
  await expect(
    summary.getByText('0 pending requests', { exact: true }),
  ).toBeVisible();
  await expect(
    summary.getByRole('region', { name: 'Failed Transactions', exact: true }),
  ).toContainText('Value: ₦0');
  for (const currency of ['GBP', 'USD', 'EUR']) {
    await page
      .getByRole('combobox', { name: 'Payment summary currency', exact: true })
      .selectOption(currency);
    const expected = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(1200.5);
    await expect(
      summary.getByRole('region', {
        name: 'Total Escrow Balance',
        exact: true,
      }),
    ).toContainText(expected);
  }
});
