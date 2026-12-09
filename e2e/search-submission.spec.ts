import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('table search waits for idle and supports Enter and the search icon', async ({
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
    route.fulfill({ json: { data: {} } }),
  );
  const calls: URL[] = [];
  await page.route('**/api/admin/jobs?**', (route) => {
    calls.push(new URL(route.request().url()));
    return route.fulfill({
      json: {
        data: {
          jobs: [{ id: 'sample-job', title: 'Sample job', status: 'active' }],
          pagination: { page: 1, limit: 10, total: 1, pages: 1 },
        },
      },
    });
  });
  await page.goto('/jobs?page=2');
  await expect(
    page.getByRole('link', { name: 'Sample job', exact: true }),
  ).toBeVisible();
  const beforeTyping = calls.length;
  const input = page.getByRole('textbox', { name: 'Search job count' });
  await input.fill('ro');
  await input.fill('roof');
  expect(calls.length).toBe(beforeTyping);
  await expect(input).toHaveValue('roof');
  await expect
    .poll(
      () =>
        calls.filter((url) => url.searchParams.get('search') === 'roof').length,
    )
    .toBe(1);
  await expect(page).toHaveURL(/search=roof/);
  await expect(page).not.toHaveURL(/page=2/);
  await input.fill('solar');
  await input.press('Enter');
  await expect
    .poll(
      () =>
        calls.filter((url) => url.searchParams.get('search') === 'solar')
          .length,
    )
    .toBe(1);
  await input.fill('cabinet');
  await page.getByRole('button', { name: 'Submit search job count' }).click();
  await expect
    .poll(
      () =>
        calls.filter((url) => url.searchParams.get('search') === 'cabinet')
          .length,
    )
    .toBe(1);
  await expect(page).toHaveURL(/search=cabinet/);
});
