import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';

test('invoices use their own endpoint, skeleton and retry without unrelated requests', async ({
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
  await page.route('**/api/admin/jobs/sample-job/invoices', async (route) => {
    calls++;
    await pending;
    return route.fulfill({
      status,
      json: {
        message: 'success',
        data: {
          invoices: [
            {
              id: 'sample-invoice',
              number: 'sample-number',
              title: 'Invoice 1',
              tag: 'Complete sample installation',
              issuedAt: '2026-11-26T11:55:40.942Z',
              dueAt: null,
              subtotal: 20000,
              currency: 'NGN',
              status: 'paid',
            },
          ],
          log: {
            total: 1,
            milestone: 1,
            additional: 0,
            paid: 1,
            pending: 0,
            overdue: 0,
          },
          totalPayable: 20000,
        },
      },
    });
  });
  await page.goto('/jobs/sample-job/invoices');
  await expect(
    page.getByRole('status', { name: 'Loading job invoices' }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('article', { name: 'Invoice 1', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('complementary', { name: 'Invoice totals' }),
  ).toContainText('20,000');
  await expect(page.getByRole('article', { name: 'Invoice 1' })).toContainText(
    'paid',
  );
  await expect(
    page.getByRole('button', { name: 'Download Invoice' }),
  ).toBeDisabled();
  await page.reload();
  await expect(
    page.getByRole('article', { name: 'Invoice 1', exact: true }),
  ).toBeVisible();
  expect(calls).toBeGreaterThan(1);
  status = 503;
  await page.reload();
  await expect(page.getByText('Unable to load job invoices.')).toBeVisible();
  status = 200;
  await page.getByRole('button', { name: 'Retry invoices' }).click();
  await expect(
    page.getByRole('article', { name: 'Invoice 1', exact: true }),
  ).toBeVisible();
  status = 403;
  await page.reload();
  await expect(
    page.getByText('You do not have permission to view job invoices.'),
  ).toBeVisible();
  expect(unrelated).toEqual([]);
});
