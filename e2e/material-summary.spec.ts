import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';

test('product summary loads independently with URL period filters and retry', async ({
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
  await page.route('**/api/admin/materials/products?**', (route) =>
    route.fulfill({
      json: {
        data: {
          products: [],
          pagination: { page: 1, limit: 10, total: 0, pages: 0 },
        },
      },
    }),
  );
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: URL[] = [];
  let fail = false;
  await page.route('**/api/admin/materials/summary?**', async (route) => {
    calls.push(new URL(route.request().url()));
    await pending;
    await route.fulfill({
      status: fail ? 503 : 200,
      json: fail
        ? { message: 'Unavailable' }
        : {
            message: 'success',
            data: {
              activeListings: 6,
              newOrders: 3,
              deliveriesInProgress: 0,
              returnedOrders: 0,
              cancelledOrders: 2,
              changes: {
                activeListings: {
                  current: 0,
                  previous: 0,
                  percentageChange: 0,
                },
                cancelledOrders: {
                  current: 1,
                  previous: 0,
                  percentageChange: 100,
                },
              },
            },
          },
    });
  });
  await page.goto('/materials?search=steel');
  const summary = page.getByRole('region', {
    name: 'Material summary',
    exact: true,
  });
  await expect(
    summary.getByRole('status', { name: 'Loading material summary' }),
  ).toBeVisible();
  release();
  await expect(
    summary.getByRole('region', { name: 'Total Active Listings', exact: true }),
  ).toContainText('6');
  await expect(
    summary.getByRole('region', { name: 'Cancelled Orders', exact: true }),
  ).toContainText('2');
  await expect(
    summary.getByRole('region', { name: 'Cancelled Orders', exact: true }),
  ).toContainText('+100%');
  await expect(
    summary.getByRole('region', {
      name: 'Deliveries in Progress',
      exact: true,
    }),
  ).toContainText('0');
  expect(calls[0]?.searchParams.get('range')).toBe('30d');
  await summary.getByLabel('Summary period').selectOption('7d');
  await expect
    .poll(() => calls.some((url) => url.searchParams.get('range') === '7d'))
    .toBe(true);
  await expect(page).toHaveURL(/search=steel&range=7d/);
  await page.goto(
    '/materials?range=7d&startDate=2026-11-01&endDate=2026-11-30',
  );
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('startDate') === '2026-11-01' &&
          !url.searchParams.has('range'),
      ),
    )
    .toBe(true);
  fail = true;
  await summary.getByLabel('Summary period').selectOption('90d');
  await expect(
    summary.getByText('Unable to load material summary.'),
  ).toBeVisible();
  fail = false;
  await summary.getByRole('button', { name: 'Retry summary' }).click();
  await expect(
    summary.getByText('Unable to load material summary.'),
  ).toHaveCount(0);
  await expect(
    summary.getByRole('region', { name: 'Total Active Listings', exact: true }),
  ).toContainText('6');
});
