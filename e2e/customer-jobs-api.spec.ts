import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
test('customer Jobs preserves original table design and sends selected filters', async ({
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
  let fail = false;
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    '**/api/admin/customers/sample-live/jobs?**',
    async (route) => {
      calls.push(new URL(route.request().url()));
      await gate;
      return route.fulfill({
        status: fail ? 503 : 200,
        json: { message: 'success', data: { unknown: true } },
      });
    },
  );
  await page.goto('/customers/sample-live/jobs?page=2');
  await expect(
    page.getByRole('status', { name: 'Loading customer jobs', exact: true }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('columnheader', { name: 'Job Role', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('columnheader', { name: 'Job Budget', exact: true }),
  ).toBeAttached();
  const search = page.getByRole('textbox', {
    name: 'Search job count',
    exact: true,
  });
  const before = calls.length;
  await search.fill('plumbing');
  expect(calls.length).toBe(before);
  await search.press('Enter');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('search') === 'plumbing' &&
          url.searchParams.get('page') === '1',
      ),
    )
    .toBe(true);
  await page
    .getByRole('button', { name: 'Toggle status filter', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Status', exact: true })
    .selectOption('pending');
  await page
    .getByRole('button', { name: 'Apply job filters', exact: true })
    .click();
  await expect
    .poll(() =>
      calls.some((url) => url.searchParams.get('status') === 'pending'),
    )
    .toBe(true);
  fail = true;
  await page.reload();
  await expect(
    page
      .getByRole('alert', { name: 'Page loading error' })
      .getByText('Unable to load customer jobs.', { exact: true }),
  ).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Reload page', exact: true }).click();
  await expect(
    page.getByRole('columnheader', { name: 'Job Role', exact: true }),
  ).toBeVisible();
});

test('customer job response renders rows, pagination and navigation to job info', async ({
  page,
  context,
}) => {
  const { customerJobsFixture } =
    await import('../src/features/customers/test/customerJobsFixture');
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
    route.fulfill({
      json: customerJobsFixture(
        Number(new URL(route.request().url()).searchParams.get('page') ?? 1),
      ),
    }),
  );
  await page.route('**/api/admin/jobs/sample-job-2/details', (route) =>
    route.fulfill({ json: { data: { unknown: true } } }),
  );
  await page.goto('/customers/sample-live/jobs');
  await expect(
    page.getByRole('link', { name: 'Sample installation', exact: true }),
  ).toHaveAttribute('href', '/jobs/sample-job-1');
  await expect(page.getByText('1 day', { exact: true })).toBeAttached();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(
    page.getByRole('link', { name: 'Sample installation', exact: true }),
  ).toHaveAttribute('href', '/jobs/sample-job-2');
  await page
    .getByLabel('Actions for Sample installation', { exact: true })
    .click();
  await expect(
    page.getByRole('link', { name: 'View Job', exact: true }),
  ).toHaveAttribute('href', '/jobs/sample-job-2');
  await page.getByRole('link', { name: 'View Job', exact: true }).click();
  await expect(page).toHaveURL(/\/jobs\/sample-job-2$/);
  await expect(
    page.getByRole('button', { name: 'Back', exact: true }),
  ).not.toHaveAttribute('href');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/\/customers\/sample-live\/jobs\?page=2$/);
  await expect(
    page.getByRole('link', { name: 'Sample installation', exact: true }),
  ).toHaveAttribute('href', '/jobs/sample-job-2');
});
