import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('reports preserves six-card layout, requests selected dates and recovers with reload', async ({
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
  await page.route('**/api/admin-auth/current-user', (r) =>
    r.fulfill({ json: ADMIN_MFA_RESPONSE_FIXTURE }),
  );
  const calls: URL[] = [];
  let fail = false;
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/admin/reports**', async (r) => {
    calls.push(new URL(r.request().url()));
    await gate;
    return r.fulfill({
      status: fail ? 503 : 200,
      json: { message: 'success', data: { unknown: true } },
    });
  });
  await page.goto('/reports');
  await expect(
    page.getByRole('status', { name: 'Loading reports', exact: true }),
  ).toBeVisible();
  release();
  for (const name of [
    'Platform Daily Churn Rates',
    'New User Acquisition Rates',
    'Job Success Rates by Timeframe',
    'Daily Active Users',
    'Material Sales Rate by Category',
    'Subscription Plan Performance',
  ])
    await expect(
      page.getByRole('heading', { name, exact: true }),
    ).toBeVisible();
  expect(calls[0]?.searchParams.has('startDate')).toBe(false);
  expect(calls[0]?.searchParams.has('endDate')).toBe(false);
  expect(calls[0]?.searchParams.has('range')).toBe(false);
  await page
    .getByRole('combobox', { name: 'Report date range', exact: true })
    .selectOption('7');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('startDate') === '2026-10-25' &&
          url.searchParams.get('endDate') === '2026-10-31',
      ),
    )
    .toBe(true);
  await page.goto('/reports?range=custom&from=2026-12-01&to=2026-12-14');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('startDate') === '2026-12-01' &&
          url.searchParams.get('endDate') === '2026-12-14',
      ),
    )
    .toBe(true);
  fail = true;
  await page.reload();
  await expect(
    page.getByRole('alert', { name: 'Page loading error' }),
  ).toContainText('Unable to load reports.');
  await expect(
    page.getByRole('heading', {
      name: 'Platform Daily Churn Rates',
      exact: true,
    }),
  ).toHaveCount(0);
  fail = false;
  await page.getByRole('button', { name: 'Reload page', exact: true }).click();
  await expect(
    page.getByRole('heading', {
      name: 'Platform Daily Churn Rates',
      exact: true,
    }),
  ).toBeVisible();
});

test('maps report response into existing chart designs with accurate counts and months', async ({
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
  await page.route('**/api/admin-auth/current-user', (r) =>
    r.fulfill({ json: ADMIN_MFA_RESPONSE_FIXTURE }),
  );
  await page.route('**/api/admin/reports**', (r) =>
    r.fulfill({
      json: {
        message: 'success',
        data: {
          range: { startDate: '2026-11-15', endDate: '2026-12-14' },
          definitions: {
            platformChurn: 'Inactive accounts by update date.',
            dailyActiveUsers: 'Unique users with activity.',
            jobSuccess: 'Completed jobs divided by created jobs.',
          },
          platformChurn: [
            { date: '2026-11-15', value: 0 },
            { date: '2026-11-16', value: 0 },
          ],
          userAcquisition: [
            { date: '2026-11-15', value: 0 },
            { date: '2026-11-16', value: 4 },
          ],
          dailyActiveUsers: [
            { date: '2026-11-15', value: 1 },
            { date: '2026-11-16', value: 4 },
          ],
          jobSuccess: {
            averageSuccessRate: 33.3,
            total: 6,
            breakdown: { listed: 3, completed: 2, active: 1 },
          },
          materialSales: [
            { category: 'Sample aggregates', itemsSold: 3, salesValue: 225000 },
            { category: 'Sample cement', itemsSold: 1, salesValue: 5000 },
          ],
          subscriptionPerformance: [
            { month: '2026-11', plan: 'Basic', subscribers: 4 },
          ],
        },
      },
    }),
  );
  await page.goto('/reports');
  const churn = page.getByRole('region', {
    name: 'Platform Daily Churn Rates',
    exact: true,
  });
  await expect(churn).toContainText('Inactive accounts by update date.');
  await expect(churn.locator('.recharts-area')).toHaveCount(1);
  const acquisition = page.getByRole('region', {
    name: 'New User Acquisition Rates',
    exact: true,
  });
  await expect(acquisition.locator('.recharts-area')).toHaveCount(1);
  const jobs = page.getByRole('region', {
    name: 'Job Success Rates by Timeframe',
    exact: true,
  });
  await expect(jobs).toContainText('33.3%');
  await expect(jobs).toContainText('listed');
  await expect(jobs.getByText('3%', { exact: true })).toHaveCount(0);
  const materials = page.getByRole('region', {
    name: 'Material Sales Rate by Category',
    exact: true,
  });
  await expect(materials).toContainText('Sample aggregates');
  await expect(materials.getByText('4', { exact: true })).toBeVisible();
  const subscriptions = page.getByRole('region', {
    name: 'Subscription Plan Performance',
    exact: true,
  });
  await expect(subscriptions).toContainText('November 2026');
  await expect(subscriptions).not.toContainText('October');
  await expect(subscriptions.locator('.recharts-bar')).toHaveCount(1);
});
