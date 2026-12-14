import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
test('customer listings uses original columns, documented filters and centered reload errors', async ({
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
  let fail = false;
  const calls: URL[] = [];
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    '**/api/admin/customers/sample-live/listings?**',
    async (route) => {
      calls.push(new URL(route.request().url()));
      await gate;
      return route.fulfill({
        status: fail ? 503 : 200,
        json: { message: 'success', data: { unknown: true } },
      });
    },
  );
  await page.goto('/customers/sample-live/listed-items');
  await expect(
    page.getByRole('status', {
      name: 'Loading customer listings',
      exact: true,
    }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('columnheader', { name: 'Product Name', exact: true }),
  ).toBeVisible();
  const search = page.getByRole('textbox', {
    name: 'Search listing count',
    exact: true,
  });
  await search.fill('cement');
  await search.press('Enter');
  await expect
    .poll(() =>
      calls.some((url) => url.searchParams.get('search') === 'cement'),
    )
    .toBe(true);
  await page
    .getByRole('button', { name: 'Toggle status filter', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Status', exact: true })
    .selectOption('pending');
  await page
    .getByRole('button', { name: 'Apply listing filters', exact: true })
    .click();
  await expect
    .poll(() =>
      calls.some((url) => url.searchParams.get('status') === 'pending'),
    )
    .toBe(true);
  fail = true;
  await page.reload();
  await expect(
    page.getByRole('alert', { name: 'Page loading error' }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Customer profile', exact: true }),
  ).toHaveCount(0);
  fail = false;
  await page.getByRole('button', { name: 'Reload page', exact: true }).click();
  await expect(
    page.getByRole('columnheader', { name: 'Product Name', exact: true }),
  ).toBeVisible();
});

test('listing response displays product data and navigates to product info', async ({
  page,
  context,
}) => {
  const { customerListingsFixture } =
    await import('../src/features/customers/test/customerListingsFixture');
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
  await page.route('**/api/admin/customers/sample-live/listings?**', (route) =>
    route.fulfill({
      json: customerListingsFixture(
        Number(new URL(route.request().url()).searchParams.get('page') ?? 1),
      ),
    }),
  );
  await page.route(
    '**/api/admin/materials/products/sample-product-2/details?**',
    (route) => route.fulfill({ json: { data: { unknown: true } } }),
  );
  await page.goto('/customers/sample-live/listed-items');
  await expect(
    page.getByRole('link', { name: 'Sample steel', exact: true }),
  ).toHaveAttribute('href', '/materials/listings/sample-product-1');
  const table = page.getByRole('region', {
    name: 'Customer Listings table scroll area',
    exact: true,
  });
  for (const value of ['steel & iron', '₦2,000/bag', '1,000 bag', '0'])
    await expect(table.getByText(value, { exact: true })).toBeAttached();
  await expect(
    table.getByText('pending', { exact: true }).locator('..'),
  ).toHaveClass(/bg-yellow-100/);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(
    page.getByRole('link', { name: 'Sample steel', exact: true }),
  ).toHaveAttribute('href', '/materials/listings/sample-product-2');
  await page.getByLabel('Actions for Sample steel', { exact: true }).click();
  await page.getByRole('link', { name: 'View Info', exact: true }).click();
  await expect(page).toHaveURL(/\/materials\/listings\/sample-product-2$/);
});
