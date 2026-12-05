import { expect, test } from '@playwright/test';
import { jobPaymentsFixture } from '../src/features/jobs/test/jobPaymentsFixture';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('payments use their own endpoint, matching skeleton and retry', async ({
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
  const unrelated: string[] = [];
  await page.route('**/api/admin/jobs?**', (route) => {
    unrelated.push('list');
    return route.fulfill({ json: {} });
  });
  await page.route('**/api/admin/jobs/sample-job/details', (route) => {
    unrelated.push('details');
    return route.fulfill({ json: {} });
  });
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let status = 200;
  let calls = 0;
  await page.route('**/api/admin/jobs/sample-job/payments', async (route) => {
    calls++;
    await pending;
    return route.fulfill({
      status,
      json: jobPaymentsFixture(),
    });
  });
  await page.goto('/jobs/sample-job/payments');
  await expect(
    page.getByRole('status', { name: 'Loading job payments' }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('table', { name: 'Job payments', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Completed Payments', exact: true }),
  ).toContainText('10,000');
  await expect(
    page.getByRole('region', { name: 'Upcoming Payments', exact: true }),
  ).toContainText('0');
  await page.reload();
  await expect(
    page.getByRole('table', { name: 'Job payments', exact: true }),
  ).toBeVisible();
  expect(calls).toBeGreaterThan(1);
  status = 503;
  await page.reload();
  await expect(page.getByText('Unable to load job payments.')).toBeVisible();
  status = 200;
  await page.getByRole('button', { name: 'Retry payments' }).click();
  await expect(
    page.getByRole('table', { name: 'Job payments', exact: true }),
  ).toBeVisible();
  status = 403;
  await page.reload();
  await expect(
    page.getByText('You do not have permission to view job payments.'),
  ).toBeVisible();
  expect(unrelated).toEqual([]);
});
