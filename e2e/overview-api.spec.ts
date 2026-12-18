import { expect, test } from '@playwright/test';
import { OVERVIEW_RESPONSE_FIXTURE } from '../src/features/dashboard/test/overviewResponseFixture';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('overview requests its endpoint with matching skeleton and no sample figures', async ({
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
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: URL[] = [];
  await page.route('**/api/admin/overview*', async (route) => {
    calls.push(new URL(route.request().url()));
    await pending;
    return route.fulfill({
      json: {
        ...OVERVIEW_RESPONSE_FIXTURE,
        data: {
          ...OVERVIEW_RESPONSE_FIXTURE.data,
          range:
            new URL(route.request().url()).searchParams.get('range') ?? '30d',
        },
      },
    });
  });
  await page.goto('/dashboard');
  await expect(
    page.getByRole('status', { name: 'Loading overview' }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('region', { name: 'Transaction Summary', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Trade Summary', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'New Sign-ups', exact: true }),
  ).toContainText('4');
  await expect(page.getByText('1250', { exact: true })).toHaveCount(0);
  await expect(
    page.getByText('Static UI preview · Synthetic presentation data', {
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByText('8 tickets to resolve', { exact: true }),
  ).toHaveCount(0);
  expect(calls).toHaveLength(1);
  expect(calls[0]?.search).toBe('');
  await expect(
    page.getByRole('combobox', { name: 'Date range', exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole('region', { name: 'Revenue Summary', exact: true }),
  ).toContainText('249,300');
  await expect(
    page.getByRole('region', { name: 'Revenue Summary', exact: true }),
  ).toContainText('-74.3%');
  await expect(
    page.getByRole('region', { name: 'Transaction Summary', exact: true }),
  ).toContainText('1,773,987.5');
  await expect(
    page.getByRole('region', { name: 'Trade Summary', exact: true }),
  ).toContainText('734,375');
  await page
    .getByRole('combobox', { name: 'Date range', exact: true })
    .selectOption('7d');
  await expect(page).toHaveURL(/range=7d/);
  await expect.poll(() => calls.at(-1)?.searchParams.get('range')).toBe('7d');
  await expect(
    page.getByRole('status', { name: 'Loading overview' }),
  ).toHaveCount(0);
  await page
    .getByRole('combobox', { name: 'Date range', exact: true })
    .selectOption('');
  await expect(page).toHaveURL('/dashboard');
  await page.reload();
  await expect.poll(() => calls.at(-1)?.search).toBe('');
  await expect(
    page.getByRole('combobox', { name: 'Date range', exact: true }),
  ).toHaveValue('');
  const searches: string[] = [];
  await page.route('**/api/admin/customers*', (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/admin/customers')
      searches.push(url.searchParams.get('search') ?? '');
    return route.fulfill({
      json: {
        data: {
          customers: [],
          pagination: { page: 1, limit: 10, total: 0, pages: 0 },
        },
      },
    });
  });
  await page
    .getByRole('textbox', { name: 'Search customers', exact: true })
    .fill('Jane & Doe');
  await page
    .getByRole('textbox', { name: 'Search customers', exact: true })
    .press('Enter');
  await expect(page).toHaveURL('/customers?search=Jane+%26+Doe');
  await expect.poll(() => searches).toContain('Jane & Doe');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test('overview errors show the centered reload component within the dashboard shell', async ({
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
  await page.route('**/api/admin/overview', (route) =>
    route.fulfill({ status: 403, json: {} }),
  );
  await page.goto('/dashboard');
  await expect(
    page.getByRole('alert', { name: 'Page loading error' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Transaction Summary' }),
  ).toHaveCount(0);
});
