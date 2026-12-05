import { expect, test } from '@playwright/test';
import { jobDetailsFixture } from '../src/features/jobs/test/jobDetailsFixture';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';

test('job info uses its detail endpoint on navigation and refresh without a list fallback', async ({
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
  await page.route('**/api/admin/jobs/summary', (route) =>
    route.fulfill({
      json: {
        data: { active: 1, applicants: 0, overdue: 0, paused: 0, completed: 0 },
      },
    }),
  );
  let listCalls = 0;
  await page.route('**/api/admin/jobs?**', (route) => {
    listCalls++;
    return route.fulfill({
      json: {
        data: {
          jobs: [
            {
              id: 'sample-live-job',
              title: 'Sample installation',
              postedBy: { firstName: 'Sample', lastName: 'Owner' },
              status: 'active',
              applicants: 0,
              budget: 1000,
              currency: 'NGN',
            },
          ],
          pagination: { page: 1, limit: 10, total: 1, pages: 1 },
        },
      },
    });
  });
  await page.route('**/api/admin/jobs/sample-live-job/applicants?**', (route) =>
    route.fulfill({
      json: { message: 'success', data: { unconfirmed: true } },
    }),
  );
  await page.route('**/api/admin/jobs/sample-live-job/invoices', (route) =>
    route.fulfill({
      json: { message: 'success', data: { unknownInvoices: true } },
    }),
  );
  await page.route('**/api/admin/jobs/sample-live-job/payments', (route) =>
    route.fulfill({
      json: { message: 'success', data: { unknownPayments: true } },
    }),
  );
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let fail = false;
  let detailCalls = 0;
  await page.route(
    '**/api/admin/jobs/sample-live-job/details',
    async (route) => {
      detailCalls++;
      await pending;
      return route.fulfill({
        status: fail ? 503 : 200,
        json: fail ? { message: 'Unavailable' } : jobDetailsFixture(),
      });
    },
  );
  await page.goto('/jobs');
  await page
    .getByRole('link', { name: 'Sample installation', exact: true })
    .click();
  await expect(page).toHaveURL(/\/jobs\/sample-live-job$/);
  await expect(
    page.getByRole('status', { name: 'Loading job details' }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('heading', { name: 'Sample installation', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(
    page.getByRole('navigation', { name: 'Job sections' }),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'Job media' })).toBeVisible();
  await expect(
    page.getByRole('complementary', { name: 'Job milestones' }),
  ).toBeAttached();
  const beforeRefresh = listCalls;
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Sample installation', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Complete sample installation', { exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByText('Payment: unpaid')).toBeVisible();
  await expect(page.getByText('1 applicant', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Pause Job', exact: true }),
  ).toHaveCSS('background-color', 'rgb(32, 196, 107)');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(
    await page
      .getByRole('heading', { name: 'Sample installation', exact: true })
      .evaluate(
        (heading) =>
          getComputedStyle(heading.closest('.overview-enter')!).animationName,
      ),
  ).toBe('none');

  await expect(
    page.getByRole('button', { name: 'Pause Job', exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Cancel Job', exact: true }),
  ).toHaveCount(0);
  expect(listCalls).toBe(beforeRefresh);
  expect(detailCalls).toBeGreaterThan(1);
  await page.getByRole('link', { name: 'Applicants', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Applicants unavailable' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Invoices', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Invoices unavailable' }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Job sections' })
    .getByRole('link', { name: 'Payments', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Payments unavailable' }),
  ).toBeVisible();
  fail = true;
  await page.goto('/jobs/sample-live-job');
  await expect(page.getByText('Unable to load job details.')).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Retry job details' }).click();
  await expect(page.getByText('Unable to load job details.')).toHaveCount(0);
  expect(listCalls).toBe(beforeRefresh);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
