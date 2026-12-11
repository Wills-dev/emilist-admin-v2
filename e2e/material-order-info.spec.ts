import { expect, test } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { materialOrdersFixture } from '../src/features/materials/test/materialOrdersFixture';
test('order info keeps product context, forwards detail filters, and refreshes without a list fallback', async ({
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
  let listCalls = 0;
  await page.route('**/api/admin/materials/orders?**', (route) => {
    listCalls++;
    return route.fulfill({ json: materialOrdersFixture() });
  });
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: URL[] = [];
  let fail = false;
  await page.route(
    '**/api/admin/materials/orders/sample-order-1/details?**',
    async (route) => {
      calls.push(new URL(route.request().url()));
      await pending;
      return route.fulfill({
        status: fail ? 503 : 200,
        json: { message: 'success', data: { unknownDetails: true } },
      });
    },
  );
  await page.goto('/materials/orders');
  await page
    .getByRole('link', { name: 'View order sample-order-1', exact: true })
    .click();
  await expect(page).toHaveURL(
    /\/materials\/orders\/sample-order-1\?productId=sample-product-1$/,
  );
  await expect(
    page.getByRole('status', { name: 'Loading order details' }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole('heading', { name: 'Sample Material 1', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Initiate Return' }),
  ).toBeEnabled();
  await expect(
    page.getByRole('complementary', { name: 'Product reviews' }),
  ).toBeAttached();
  const beforeRefresh = listCalls;
  await page.goto(
    '/materials/orders/sample-order-1?productId=sample-product-1&page=2&limit=5',
  );
  await expect(
    page.getByRole('heading', { name: 'Order Info', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('productId') === 'sample-product-1' &&
          url.searchParams.get('page') === '2' &&
          url.searchParams.get('limit') === '5',
      ),
    )
    .toBe(true);
  const search = page.getByRole('textbox', { name: 'Search comments' });
  await search.fill('quality');
  await search.press('Enter');
  await expect
    .poll(() =>
      calls.some(
        (url) =>
          url.searchParams.get('productId') === 'sample-product-1' &&
          url.searchParams.get('page') === '1' &&
          url.searchParams.get('limit') === '5' &&
          url.searchParams.get('search') === 'quality',
      ),
    )
    .toBe(true);
  await page.reload();
  await expect(
    page.getByRole('textbox', { name: 'Search comments' }),
  ).toHaveValue('quality');
  expect(listCalls).toBe(beforeRefresh);
  fail = true;
  await page.reload();
  await expect(page.getByText('Unable to load order details.')).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Retry order details' }).click();
  await expect(page.getByText('Unable to load order details.')).toHaveCount(0);
  expect(listCalls).toBe(beforeRefresh);
});

test('order response populates detail and return modal after direct navigation', async ({
  page,
  context,
}) => {
  const { materialOrderDetailFixture } =
    await import('../src/features/materials/test/materialOrderDetailFixture');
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
  let listCalls = 0;
  await page.route('**/api/admin/materials/orders?**', (route) => {
    listCalls++;
    return route.fulfill({ json: materialOrdersFixture() });
  });
  let canReturn = true;
  await page.route(
    '**/api/admin/materials/orders/sample-order-1/details?**',
    (route) => {
      const body = materialOrderDetailFixture();
      body.data.canInitiateReturn = canReturn;
      return route.fulfill({ json: body });
    },
  );
  await page.goto(
    '/materials/orders/sample-order-1?productId=sample-product-1',
  );
  await expect(
    page.getByRole('heading', { name: 'Sample Cement', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('123 Sample Street')).toBeVisible();
  await expect(page.getByText('Order product description.')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'buyer123', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: '0 Reviews', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('No comments yet', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Sample Cement image 1', exact: true }),
  ).toBeAttached();
  await page
    .getByRole('button', { name: 'Initiate Return', exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByText('Sample Cement', { exact: true }),
  ).toBeVisible();
  await expect(
    dialog.getByText('Sample Merchant', { exact: false }),
  ).toBeVisible();
  await expect(dialog.getByText('₦4,000', { exact: true })).toBeVisible();
  await expect(
    dialog.getByText('Quantity: 1 bag', { exact: true }),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  canReturn = false;
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Initiate Return', exact: true }),
  ).toBeDisabled();
  expect(listCalls).toBe(0);
});
