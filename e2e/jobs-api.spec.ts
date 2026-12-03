import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';

test('jobs skeleton, server filters, pagination, and recoverable errors', async ({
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
  const ready = new Promise<void>((resolve) => {
    release = resolve;
  });
  let summaryFail = true;
  await page.route('**/api/admin/jobs/summary', async (route) => {
    await ready;
    return route.fulfill({
      status: summaryFail ? 503 : 200,
      json: summaryFail
        ? { message: 'Unavailable' }
        : {
            message: 'success',
            data: {
              total: 12,
              active: 2,
              applicants: 7,
              overdue: 0,
              paused: 0,
              completed: 3,
            },
          },
    });
  });
  let fail = false;
  await page.route('**/api/admin/jobs?**', async (route) => {
    await ready;
    if (fail)
      return route.fulfill({ status: 403, json: { message: 'Forbidden' } });
    const params = new URL(route.request().url()).searchParams;
    const currentPage = Number(params.get('page') || 1);
    return route.fulfill({
      json: {
        message: 'success',
        data: {
          jobs: [
            {
              id: `live-job-${currentPage}`,
              title: `Roof job ${currentPage}`,
              postedBy: {
                _id: 'sample-poster',
                firstName: 'Sample',
                lastName: 'Poster',
              },
              status: 'active',
              createdAt: '2026-11-20T10:30:00.000Z',
              updatedAt: '2026-11-20T10:30:00.000Z',
            },
          ],
          pagination: {
            page: currentPage,
            limit: 10,
            total: 11,
            pages: 2,
          },
        },
      },
    });
  });
  await page.goto('/jobs');
  await expect(
    page.getByRole('status', { name: 'Loading jobs' }),
  ).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Loading job summary' }),
  ).toBeVisible();
  release();
  const summary = page.getByRole('region', {
    name: 'Job summary',
    exact: true,
  });
  await expect(summary.getByText('Unable to load job summary.')).toBeVisible();
  summaryFail = false;
  await summary.getByRole('button', { name: 'Retry job summary' }).click();
  await expect(summary.getByRole('alert')).toHaveCount(0);
  await expect(summary.getByRole('region')).toHaveCount(5);
  await expect(
    summary.getByRole('region', { name: 'Total Active Jobs', exact: true }),
  ).toContainText('2');
  await expect(
    page.getByRole('cell', { name: 'Roof job 1', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Sample Poster' }),
  ).toHaveAttribute('href', '/customers/sample-poster');
  await expect(
    page.getByRole('link', { name: 'Roof job 1', exact: true }),
  ).toHaveAttribute('href', '/jobs/live-job-1');
  const actions = page.getByLabel('Actions for Roof job 1');
  await actions.click();
  await expect(
    page.getByRole('button', { name: 'Cancel — unavailable' }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'List — unavailable' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'View', exact: true }),
  ).toHaveAttribute('href', '/jobs/live-job-1');
  await page.keyboard.press('Escape');
  await expect(actions).toBeFocused();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(
    page.getByRole('cell', { name: 'Roof job 2', exact: true }),
  ).toBeVisible();
  await page.getByRole('textbox', { name: 'Search job count' }).fill('Roof');
  await expect(page).toHaveURL(/search=Roof/);
  await expect(page).not.toHaveURL(/page=2/);
  await page.getByRole('button', { name: 'Toggle status filter' }).click();
  await page
    .getByRole('combobox', { name: 'Filter by status' })
    .selectOption('active');
  await expect(page).toHaveURL(/status=active/);
  fail = true;
  await page.getByRole('textbox', { name: 'Search job count' }).fill('denied');
  await expect(
    page
      .getByRole('alert')
      .filter({ hasText: 'You do not have permission to view jobs.' }),
  ).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(
    page.getByRole('cell', { name: 'Roof job 1', exact: true }),
  ).toBeVisible();
  await page.route('**/api/admin/jobs?**', (route) =>
    route.fulfill({
      json: {
        message: 'another envelope',
        items: [{ label: 'Unknown shape' }],
      },
    }),
  );
  await page
    .getByRole('textbox', { name: 'Search job count' })
    .fill('new-shape');
  await expect(
    page.getByText('Data received. Table view is not available yet.'),
  ).toBeVisible();
});
