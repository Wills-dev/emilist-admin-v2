import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('customer details uses original layout on direct visit and refresh without list fallback', async ({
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
  let lists = 0;
  await page.route('**/api/admin/customers?**', (route) => {
    lists++;
    return route.fulfill({ json: { data: {} } });
  });
  let fail = false;
  let details = 0;
  await page.route('**/api/admin/customers/sample-live/details', (route) => {
    details++;
    return route.fulfill({
      status: fail ? 503 : 200,
      json: { message: 'success', data: { unknown: true } },
    });
  });
  await page.goto('/customers/sample-live');
  await expect(
    page.getByRole('region', { name: 'Customer profile', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('navigation', {
      name: 'Customer profile sections',
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'User Details', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Edit User Profile', exact: true }),
  ).toBeDisabled();
  await page.reload();
  await expect(
    page.getByRole('region', { name: 'User Details', exact: true }),
  ).toBeVisible();
  expect(details).toBeGreaterThanOrEqual(2);
  expect(lists).toBe(0);
  fail = true;
  await page.reload();
  await expect(
    page.getByText('Unable to load customer details.', { exact: true }),
  ).toBeVisible();
  fail = false;
  await page
    .getByRole('button', { name: 'Retry customer details', exact: true })
    .click();
  await expect(
    page.getByText('Unable to load customer details.', { exact: true }),
  ).toHaveCount(0);
});

test('supplied details populate the original grid with null fields unavailable', async ({
  page,
  context,
}) => {
  const { customerDetailFixture } =
    await import('../src/features/customers/test/customerDetailFixture');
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
  await page.goto('/customers/sample-live');
  await expect(
    page.getByRole('heading', { name: 'Sample Customer', exact: true }),
  ).toBeVisible();
  const detail = page.getByRole('region', {
    name: 'User Details',
    exact: true,
  });
  for (const value of [
    'English, French',
    'Sample City',
    'Sample State',
    'Sample Country',
    '+234 1234567890',
    '+234 1234567891',
    'Complete',
    'Active',
    'Sample customer biography.',
  ])
    await expect(detail.getByText(value, { exact: true })).toBeVisible();
  await expect(page.getByText('sample123', { exact: true })).toBeVisible();
  await expect(page.getByText('Wallet Balance', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Customer portrait', exact: true }),
  ).toHaveCount(0);
});
