import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('customer summary has matching loading cards and accepts unknown response with retry', async ({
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
  let fail = false;
  await page.route('**/api/admin/customers/summary', async (route) => {
    await gate;
    return route.fulfill({
      status: fail ? 503 : 200,
      json: { message: 'success', data: { unknown: true } },
    });
  });
  await page.goto('/customers');
  await expect(
    page.getByRole('status', { name: 'Loading customer summary', exact: true }),
  ).toBeVisible();
  release();
  const summary = page.getByRole('region', {
    name: 'Customer summary',
    exact: true,
  });
  await expect(summary.getByText('—', { exact: true })).toHaveCount(5);
  fail = true;
  await page.reload();
  await expect(
    summary.getByText('Unable to load customer summary.', { exact: true }),
  ).toBeVisible();
  fail = false;
  await summary
    .getByRole('button', { name: 'Retry customer summary', exact: true })
    .click();
  await expect(
    summary.getByText('Unable to load customer summary.', { exact: true }),
  ).toHaveCount(0);
});

test('customer summary displays supplied totals and zeros', async ({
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
  await page.route('**/api/admin/customers/summary', (route) =>
    route.fulfill({
      json: {
        message: 'success',
        data: {
          totalCustomers: 19,
          activeCustomers: 19,
          pendingKyc: 0,
          inactiveCustomers: 0,
          experts: 8,
          merchants: 5,
        },
      },
    }),
  );
  await page.goto('/customers');
  const summary = page.getByRole('region', {
    name: 'Customer summary',
    exact: true,
  });
  for (const [label, value] of [
    ['Active Customers', '19'],
    ['Pending KYC', '0'],
    ['Inactive Customers', '0'],
    ['Experts', '8'],
    ['Merchants', '5'],
  ])
    await expect(
      summary.getByRole('region', { name: label, exact: true }),
    ).toContainText(value!);
  await expect(
    page.getByRole('heading', { name: 'CUSTOMER COUNT: 19', exact: true }),
  ).toBeVisible();
});
