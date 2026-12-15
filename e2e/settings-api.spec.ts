import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('settings requests unknown response, debounces search and recovers with reload', async ({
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
  await page.route('**/api/admin/settings**', async (r) => {
    calls.push(new URL(r.request().url()));
    await gate;
    return r.fulfill({
      status: fail ? 503 : 200,
      json: { message: 'success', data: { unknown: true } },
    });
  });
  await page.goto('/settings');
  await expect(
    page.getByRole('status', { name: 'Loading settings', exact: true }),
  ).toBeVisible();
  release();
  for (const name of [
    'Platform Settings',
    'Subscription Settings',
    'Spotlight Customers of the Week',
  ])
    await expect(
      page.getByRole('heading', { name: name.toUpperCase(), exact: true }),
    ).toBeVisible();
  expect(calls[0]?.searchParams.has('search')).toBe(false);
  const search = page.getByRole('textbox', {
    name: 'Search spotlight candidates',
    exact: true,
  });
  const before = calls.length;
  await search.fill('sample');
  expect(calls.length).toBe(before);
  await search.press('Enter');
  await expect
    .poll(() =>
      calls.some((url) => url.searchParams.get('search') === 'sample'),
    )
    .toBe(true);
  await page.goto('/settings/permissions');
  await expect(
    page.getByRole('columnheader', { name: 'Role name', exact: true }),
  ).toBeVisible();
  const roleSearch = page.getByRole('textbox', {
    name: 'Search admin roles',
    exact: true,
  });
  await roleSearch.fill('staff');
  await roleSearch.press('Enter');
  await expect
    .poll(() => calls.some((url) => url.searchParams.get('search') === 'staff'))
    .toBe(true);
  fail = true;
  await page.reload();
  await expect(
    page.getByRole('alert', { name: 'Page loading error' }),
  ).toContainText('Unable to load settings.');
  fail = false;
  await page.getByRole('button', { name: 'Reload page', exact: true }).click();
  await expect(
    page.getByRole('columnheader', { name: 'Role name', exact: true }),
  ).toBeVisible();
});

test('populates settings without guessed plan currencies, completion rates or admin privileges', async ({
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
  await page.route('**/api/admin/settings**', (r) =>
    r.fulfill({
      json: {
        message: 'success',
        data: {
          platform: {
            platformCommissionPercent: 5,
            withdrawalCurrency: 'NGN',
            minimumWithdrawalAmount: 2000,
            maximumWithdrawalAmount: 5000000,
            minimumDepositAmount: 1000,
            vat: 7.5,
            costPerDay: 5,
            costPerClick: 1,
            certificateVerificationPrice: 10,
            userVerificationPrice: 20,
            businessVerificationPrice: 30,
          },
          subscriptions: [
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
          ],
          spotlight: {
            expertUserId: null,
            merchantUserId: null,
            candidates: [
              {
                _id: 'sample-customer',
                firstName: 'Sample',
                lastName: 'Customer',
                uniqueId: 'sample',
                expert: {
                  businessName: 'Sample Services',
                  averageRating: 0,
                  reviewCount: 0,
                },
                merchant: { listings: 1, unitsSold: 0 },
              },
            ],
          },
          roles: [
            {
              _id: 'sample-admin',
              fullName: 'Sample Admin',
              email: 'admin@example.invalid',
              role: 'superAdmin',
              department: 'Operations',
              permissions: [],
              status: 'Active',
              createdAt: '2026-12-15T08:00:00Z',
            },
          ],
        },
      },
    }),
  );
  await page.goto('/settings');
  await expect(
    page.getByRole('textbox', { name: 'Platform Commission (%)', exact: true }),
  ).toHaveValue('5');
  await expect(
    page.getByRole('textbox', { name: 'Maximum withdrawal', exact: true }),
  ).toHaveValue('5,000,000');
  await expect(
    page.getByRole('textbox', { name: 'VAT (%)', exact: true }),
  ).toHaveValue('7.5');
  const plans = page.getByRole('region', {
    name: 'Subscription plans',
    exact: true,
  });
  await expect(plans.getByRole('article')).toHaveCount(2);
  await expect(plans).not.toContainText('Current Plan');
  await expect(plans).not.toContainText('/month');
  await expect(
    page.getByRole('link', { name: 'Sample Customer', exact: true }),
  ).toHaveCount(2);
  await expect(
    page.getByRole('link', { name: 'Sample Customer', exact: true }).first(),
  ).toHaveAttribute('href', '/customers/sample-customer');
  await expect(page.getByRole('radio')).toHaveCount(2);
  await expect(page.getByRole('radio').first()).not.toBeChecked();
  await expect(page.getByText('Units sold: 0', { exact: true })).toBeVisible();
  await page.goto('/settings/permissions');
  const roles = page.getByRole('table', { name: 'Admin roles', exact: true });
  await expect(roles).toContainText('Sample Admin');
  await expect(roles).toContainText('superAdmin');
  await expect(roles).toContainText('No Permissions');
  await expect(roles).not.toContainText('Full Access');
});
