import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
test('services tab requests selected customer with service skeleton and retry', async ({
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
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let fail = false;
  let calls = 0;
  await page.route(
    '**/api/admin/customers/sample-live/services',
    async (route) => {
      calls++;
      await gate;
      return route.fulfill({
        status: fail ? 503 : 200,
        json: { message: 'success', data: { unconfirmed: true } },
      });
    },
  );
  await page.goto('/customers/sample-live/services');
  await expect(
    page.getByRole('status', {
      name: 'Loading customer services',
      exact: true,
    }),
  ).toBeVisible();
  release();
  await expect(
    page.getByText('Service information unavailable', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Sample Customer', exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText('Service information unavailable', { exact: true }),
  ).toBeVisible();
  expect(calls).toBeGreaterThanOrEqual(2);
  fail = true;
  await page.reload();
  await expect(
    page.getByText('Unable to load customer services.', { exact: true }),
  ).toBeVisible();
  fail = false;
  await page
    .getByRole('button', { name: 'Retry customer services', exact: true })
    .click();
  await expect(
    page.getByText('Service information unavailable', { exact: true }),
  ).toBeVisible();
});

test('service response populates original profile layout, metrics, images and empty credentials', async ({
  page,
  context,
}) => {
  const { customerServicesFixture } =
    await import('../src/features/customers/test/customerServicesFixture');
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
  await page.route('**/api/admin/customers/sample-live/services', (route) =>
    route.fulfill({ json: customerServicesFixture() }),
  );
  await page.goto('/customers/sample-live/services');
  const service = page.getByRole('region', { name: 'Services', exact: true });
  await expect(
    service.getByRole('button', { name: 'Plumber', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    service.getByRole('heading', {
      name: 'Sample Plumbing Services',
      exact: true,
    }),
  ).toBeVisible();
  for (const value of [
    '₦15,000 Per Day',
    '₦620,000',
    '5/5',
    '66.67%',
    'Not verified',
    'No certification supplied.',
    'No membership supplied.',
    'No insurance supplied.',
  ])
    await expect(service.getByText(value, { exact: true })).toBeVisible();
  await expect(
    service.getByRole('img', {
      name: 'Sample Plumbing Services image 1',
      exact: true,
    }),
  ).toBeAttached();
});
