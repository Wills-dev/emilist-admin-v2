import { expect, test } from '@playwright/test';
import { materialOrdersFixture } from '../src/features/materials/test/materialOrdersFixture';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('material orders forward URL filters with a matching skeleton and independent recovery', async ({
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
  await page.route('**/api/admin/materials/summary?**', (route) =>
    route.fulfill({ json: { data: {} } }),
  );
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: URL[] = [];
  let status = 200;
  await page.route('**/api/admin/materials/orders?**', async (route) => {
    calls.push(new URL(route.request().url()));
    await pending;
    return route.fulfill({
      status,
      json: materialOrdersFixture(
        Number(new URL(route.request().url()).searchParams.get('page') ?? 1),
        Number(new URL(route.request().url()).searchParams.get('limit') ?? 10),
      ),
    });
  });
  await page.goto('/materials/orders?page=2');
  await expect(
    page.getByRole('status', { name: 'Loading material orders' }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('table', { name: 'Material Orders', exact: true }),
  ).toBeVisible();
  expect(calls[0]?.searchParams.get('page')).toBe('2');
  expect(calls[0]?.searchParams.get('limit')).toBe('10');
  await expect(
    page.getByRole('button', { name: 'Next', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Previous', exact: true }).click();
  await expect(page).toHaveURL(/page=1/);
  const table = page.getByRole('table', {
    name: 'Material Orders',
    exact: true,
  });
  await expect(
    table.getByRole('link', {
      name: 'View info for Sample Material 1',
      exact: true,
    }),
  ).toHaveAttribute('href', '/materials/listings/sample-product-1');
  await expect(
    table.getByRole('link', { name: 'Sample Buyer', exact: true }).first(),
  ).toHaveAttribute('href', '/customers/sample-buyer');
  await expect(table.locator('tbody tr').nth(1)).toContainText('—');
  await expect(table.locator('tbody tr').first()).toContainText('₦15,000');
  await expect(
    table.getByRole('link', {
      name: 'View order sample-order-1',
      exact: true,
    }),
  ).toHaveAttribute(
    'href',
    '/materials/orders/sample-order-1?productId=sample-product-1',
  );

  await page
    .getByRole('textbox', { name: 'Search orders', exact: true })
    .fill('sample');
  await expect(page).not.toHaveURL(/page=2/);
  await page.getByRole('button', { name: 'Toggle status filter' }).click();
  await page
    .getByRole('combobox', { name: 'Delivery status', exact: true })
    .selectOption('received');
  await page
    .getByRole('combobox', { name: 'Payment status', exact: true })
    .selectOption('paid');
  await page.getByLabel('Orders per page').selectOption('20');
  await page.getByRole('button', { name: 'Apply order filters' }).click();
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('search') === 'sample' &&
          url.searchParams.get('page') === '1' &&
          url.searchParams.get('limit') === '20' &&
          url.searchParams.get('deliveryStatus') === 'received' &&
          url.searchParams.get('paymentStatus') === 'paid',
      ),
    )
    .toBe(true);
  await page.reload();
  await expect(
    page.getByRole('textbox', { name: 'Search orders', exact: true }),
  ).toHaveValue('sample');
  status = 503;
  await page.reload();
  await expect(
    page
      .getByRole('alert', { name: 'Page loading error' })
      .getByText('Unable to load material orders.'),
  ).toBeVisible();
  status = 200;
  await page.getByRole('button', { name: 'Reload page' }).click();
  await expect(
    page.getByRole('table', { name: 'Material Orders', exact: true }),
  ).toBeVisible();
  status = 403;
  await page.reload();
  await expect(
    page
      .getByRole('alert', { name: 'Page loading error' })
      .getByText('Unable to load material orders.'),
  ).toBeVisible();
});
