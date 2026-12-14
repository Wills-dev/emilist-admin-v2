import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
test('customer Orders uses documented filters, original columns and centered reload recovery', async ({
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
    '**/api/admin/customers/sample-live/orders?**',
    async (route) => {
      calls.push(new URL(route.request().url()));
      await gate;
      return route.fulfill({
        status: fail ? 503 : 200,
        json: { message: 'success', data: { unknown: true } },
      });
    },
  );
  await page.goto('/customers/sample-live/orders?page=2&search=ignored');
  await expect(
    page.getByRole('status', { name: 'Loading customer orders', exact: true }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('columnheader', { name: 'Product Name', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('textbox', { name: 'Search order count', exact: true }),
  ).toHaveCount(0);
  expect(calls[0]?.searchParams.has('search')).toBe(false);
  await page
    .getByRole('button', { name: 'Toggle status filter', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Status', exact: true })
    .selectOption('pending');
  await page
    .getByRole('combobox', { name: 'Orders per page', exact: true })
    .selectOption('20');
  await page
    .getByRole('button', { name: 'Apply order filters', exact: true })
    .click();
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('status') === 'pending' &&
          url.searchParams.get('limit') === '20' &&
          url.searchParams.get('page') === '1',
      ),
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

test('populates purchased products and preserves selected product in order links', async ({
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
  await page.route('**/api/admin/customers/sample-live/orders?**', (route) =>
    route.fulfill({
      json: {
        message: 'success',
        data: {
          orders: [
            {
              _id: 'sample-order',
              createdAt: '2026-11-25T19:34:42.193Z',
              status: 'completed',
              paymentStatus: 'paid',
              deliveryStatus: 'received',
              totalAmount: 4000,
              products: [
                {
                  _id: 'sample-item',
                  productId: 'sample-product',
                  productName: 'Sample Cement',
                  categoryName: 'cement',
                  quantity: 1,
                  quantityMetric: 'bag',
                  price: 5000,
                  currency: 'NGN',
                },
              ],
            },
          ],
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      },
    }),
  );
  await page.goto('/customers/sample-live/orders');
  const product = page.getByRole('link', {
    name: 'Sample Cement',
    exact: true,
  });
  await expect(product).toHaveAttribute(
    'href',
    '/materials/orders/sample-order?productId=sample-product',
  );
  const row = page.getByRole('row').filter({ has: product });
  await expect(row).toContainText('1 bag');
  await expect(row).toContainText('5,000');
  await expect(row).toContainText('paid');
  await expect(row).toContainText('completed');
  await expect(row).toContainText('received');
  await row.getByLabel('Actions for Sample Cement', { exact: true }).click();
  await expect(
    page.getByRole('link', { name: 'View Order', exact: true }),
  ).toHaveAttribute(
    'href',
    '/materials/orders/sample-order?productId=sample-product',
  );
});

test('customer sales maps sales collection and sends debounced search', async ({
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
  await page.route('**/api/admin/customers/sample-live/sales?**', (route) => {
    calls.push(new URL(route.request().url()));
    return route.fulfill({
      json: {
        message: 'success',
        data: {
          sales: [
            {
              _id: 'sale',
              userId: 'sample-buyer',
              shippingAddress: 'Example delivery address',
              createdAt: '2026-11-25T19:34:42.193Z',
              deliveryStatus: 'received',
              products: {
                productId: 'product',
                productName: 'Sample sale',
                price: 25,
                currency: 'USD',
                quantity: 2,
                quantityMetric: 'bag',
              },
            },
          ],
          page: 1,
          total: 1,
          totalPages: 1,
        },
      },
    });
  });
  await page.goto('/customers/sample-live/sales');
  await expect(
    page.getByRole('columnheader', { name: 'Sale Date', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Sample sale', exact: true }),
  ).toHaveAttribute('href', '/materials/orders/sale?productId=product');
  await expect(
    page.getByRole('link', { name: 'sample-buyer', exact: true }),
  ).toHaveAttribute('href', '/customers/sample-buyer');
  await expect(
    page.getByRole('cell', { name: 'Example delivery address', exact: true }),
  ).toBeVisible();
  const search = page.getByRole('textbox', {
    name: 'Search sales count',
    exact: true,
  });
  await search.fill('cement');
  await search.press('Enter');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('search') === 'cement' &&
          url.searchParams.get('page') === '1',
      ),
    )
    .toBe(true);
});
