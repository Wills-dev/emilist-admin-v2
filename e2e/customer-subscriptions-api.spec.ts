import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
test('customer subscriptions requests pagination, shows plan/history skeletons and reload recovery', async ({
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
    '**/api/admin/customers/sample-live/subscriptions?**',
    async (route) => {
      calls.push(new URL(route.request().url()));
      await gate;
      return route.fulfill({
        status: fail ? 503 : 200,
        json: { message: 'success', data: { unknown: true } },
      });
    },
  );
  await page.goto(
    '/customers/sample-live/subscriptions?page=2&search=ignored&status=ignored',
  );
  await expect(
    page.getByRole('status', {
      name: 'Loading customer subscriptions',
      exact: true,
    }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('columnheader', { name: 'Subscription Date', exact: true }),
  ).toBeVisible();
  expect(calls[0]?.searchParams.get('page')).toBe('2');
  expect(calls[0]?.searchParams.has('search')).toBe(false);
  expect(calls[0]?.searchParams.has('status')).toBe(false);
  await expect(
    page.getByRole('textbox', {
      name: 'Search subscription history',
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('region', { name: 'Subscription plans', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Toggle status filter', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Subscriptions per page', exact: true })
    .selectOption('20');
  await page
    .getByRole('button', { name: 'Apply subscription filters', exact: true })
    .click();
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('page') === '1' &&
          url.searchParams.get('limit') === '20',
      ),
    )
    .toBe(true);
  fail = true;
  await page.reload();
  await expect(
    page.getByRole('alert', { name: 'Page loading error' }),
  ).toContainText('Unable to load customer subscriptions.');
  await expect(
    page.getByRole('table', {
      name: 'Customer Subscription History',
      exact: true,
    }),
  ).toHaveCount(0);
  fail = false;
  await page.getByRole('button', { name: 'Reload page', exact: true }).click();
  await expect(
    page.getByRole('columnheader', { name: 'Subscription Date', exact: true }),
  ).toBeVisible();
});

test('populates current plan and history without inventing paid dates, currencies or receipts', async ({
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
  await page.route(
    '**/api/admin/customers/sample-live/subscriptions?**',
    (route) => {
      const url = new URL(route.request().url());
      calls.push(url);
      return route.fulfill({
        json: {
          message: 'success',
          data: {
            subscriptions: [
              {
                _id: 'sample-subscription',
                planId: {
                  _id: 'basic',
                  name: 'Basic',
                  price: 0,
                  duration: 0,
                  isActive: true,
                },
                status: 'active',
                startDate: '2026-06-04T21:47:29.025Z',
              },
            ],
            plans: [
              {
                _id: 'basic',
                name: 'Basic',
                price: 0,
                duration: 0,
                isActive: true,
              },
              {
                _id: 'silver',
                name: 'Silver',
                price: 24000,
                duration: 30,
                isActive: true,
              },
              {
                _id: 'gold',
                name: 'Gold',
                price: 32000,
                duration: 30,
                isActive: true,
              },
              {
                _id: 'platinum',
                name: 'Platinum',
                price: 48000,
                duration: 30,
                isActive: true,
              },
            ],
            receipts: [],
            total: 11,
            page: Number(url.searchParams.get('page') ?? 1),
            totalPages: 2,
          },
        },
      });
    },
  );
  await page.goto('/customers/sample-live/subscriptions');
  const plans = page.getByRole('region', {
    name: 'Subscription plans',
    exact: true,
  });
  await expect(plans.getByRole('article')).toHaveCount(4);
  const basic = plans.getByRole('article').filter({
    has: page.getByRole('heading', {
      name: 'Basic Plan Active',
      exact: true,
    }),
  });
  await expect(basic).toContainText('Current Plan');
  await expect(basic).toContainText('Started 04/06/2026');
  await expect(plans.getByText('Current Plan', { exact: true })).toHaveCount(1);
  const silver = plans.getByRole('article').filter({
    has: page.getByRole('heading', {
      name: 'Silver Plan Available',
      exact: true,
    }),
  });
  await expect(silver).toContainText('24,000');
  await expect(silver).toContainText('/30 days');
  await expect(plans).not.toContainText('/month');
  await expect(plans).not.toContainText('Day 2 of 30');
  await expect(
    page.getByText('Static plans · Billing actions unavailable', {
      exact: true,
    }),
  ).toHaveCount(0);
  const history = page.getByRole('table', {
    name: 'Customer Subscription History',
    exact: true,
  });
  await expect(
    history.getByRole('cell', { name: 'Basic Plan', exact: true }),
  ).toBeVisible();
  await expect(
    history.getByRole('cell', { name: '0', exact: true }),
  ).toBeVisible();
  await expect(
    history.getByRole('cell', { name: '04/06/2026', exact: true }),
  ).toHaveCount(1);
  await expect(
    history.getByRole('button', {
      name: 'Print receipt unavailable',
      exact: true,
    }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect
    .poll(() => calls.some((url) => url.searchParams.get('page') === '2'))
    .toBe(true);
});
