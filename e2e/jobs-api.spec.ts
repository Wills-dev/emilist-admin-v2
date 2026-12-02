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
              _id: `live-job-${currentPage}`,
              name: `Roof job ${currentPage}`,
              status: 'active',
              createdAt: '2026-11-20T10:30:00.000Z',
              updatedAt: '2026-11-20T10:30:00.000Z',
            },
          ],
          pagination: {
            currentPage,
            pageSize: 10,
            totalRecords: 11,
            totalPages: 2,
            hasNextPage: currentPage === 1,
            hasPreviousPage: currentPage === 2,
          },
        },
      },
    });
  });
  await page.goto('/jobs');
  await expect(
    page.getByRole('status', { name: 'Loading jobs' }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('cell', { name: 'Roof job 1', exact: true }),
  ).toBeVisible();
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
