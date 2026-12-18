import { expect, test } from '@playwright/test';
import { materialOrdersFixture } from '../src/features/materials/test/materialOrdersFixture';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
test('product orders use their own endpoint and retain Product Info navigation', async ({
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
  const calls: URL[] = [];
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/admin-auth/current-user')
      return route.fulfill({ json: ADMIN_MFA_RESPONSE_FIXTURE });
    calls.push(url);
    await pending;
    const fixture = materialOrdersFixture();
    return route.fulfill({
      json: {
        ...fixture,
        data: {
          ...fixture.data,
          summary: {
            totalOrders: 12,
            totalUnits: 1000,
            totalSales: 5000,
            totalDiscount: 1000,
            averageOrderValue: 5000,
          },
        },
      },
    });
  });
  await page.goto(
    '/materials/listings/sample-product/orders?search=cement&deliveryStatus=delivered&paymentStatus=paid',
  );
  await expect(
    page.getByRole('status', { name: 'Loading product order summary' }),
  ).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Loading material orders' }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Total Active Listings', exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText('152,130', { exact: true })).toHaveCount(0);
  release();
  await expect(
    page.getByRole('region', { name: 'Total Sales', exact: true }),
  ).toContainText('5,000');
  await expect(
    page.getByRole('region', { name: 'Total Discount', exact: true }),
  ).toContainText('1,000');
  const table = page.getByRole('table', {
    name: 'Material Orders',
    exact: true,
  });
  await expect(table).toBeVisible();
  await expect(table.locator('tbody tr').first()).toContainText('₦15,000');
  await expect(
    table.getByRole('link', { name: 'Sample Buyer' }).first(),
  ).toHaveAttribute('href', '/customers/sample-buyer');
  await expect(
    table.getByRole('link', { name: 'View order sample-order-1', exact: true }),
  ).toHaveAttribute(
    'href',
    '/materials/orders/sample-order-1?productId=sample-product-1',
  );
  expect(calls.map((url) => url.pathname)).toEqual([
    '/api/admin/materials/products/sample-product/orders',
  ]);
  expect(calls[0]?.searchParams.get('search')).toBe('cement');
  expect(calls[0]?.searchParams.get('deliveryStatus')).toBe('delivered');
  expect(calls[0]?.searchParams.get('paymentStatus')).toBe('paid');
  expect(calls[0]?.searchParams.has('page')).toBe(false);
  expect(calls[0]?.searchParams.has('limit')).toBe(false);
  await expect(
    page.getByRole('link', { name: 'Product Info', exact: true }),
  ).toHaveAttribute('href', '/materials/listings/sample-product');
});
