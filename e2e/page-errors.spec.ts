import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
test('page errors show only centered reload content inside the dashboard shell and reload recovers', async ({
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
    route.fulfill({ json: { data: { totalCustomers: 19 } } }),
  );
  let fail = true;
  await page.route('**/api/admin/customers?**', (route) =>
    route.fulfill({
      status: fail ? 503 : 200,
      json: { data: { customers: [], page: 1, total: 0, totalPages: 0 } },
    }),
  );
  await page.goto('/customers');
  const main = page.getByRole('main', { name: 'Administration workspace' });
  const error = page.getByRole('alert', { name: 'Page loading error' });
  await expect(error).toBeVisible();
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Toggle status filter' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('region', { name: 'Customer summary', exact: true }),
  ).toHaveCount(0);
  await expect(main.getByRole('button')).toHaveCount(1);
  const bounds = await main.boundingBox();
  const button = await error
    .getByRole('button', { name: 'Reload page' })
    .boundingBox();
  expect(
    Math.abs(button!.x + button!.width / 2 - (bounds!.x + bounds!.width / 2)),
  ).toBeLessThan(5);
  expect(
    Math.abs(button!.y + button!.height / 2 - (bounds!.y + bounds!.height / 2)),
  ).toBeLessThan(100);
  fail = false;
  await error.getByRole('button', { name: 'Reload page' }).click();
  await expect(error).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Toggle status filter' }),
  ).toBeVisible();
});
test('nested customer tab errors hide the profile and tabs as well', async ({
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
  await page.route('**/api/admin/customers/sample-live/jobs?**', (route) =>
    route.fulfill({ status: 503, json: { message: 'unavailable' } }),
  );
  await page.goto('/customers/sample-live/jobs');
  await expect(
    page.getByRole('alert', { name: 'Page loading error' }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Customer profile', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('navigation', {
      name: 'Customer profile sections',
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(page.getByRole('banner')).toBeVisible();
});
